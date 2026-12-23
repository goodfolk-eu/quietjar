import { sendEmail } from "../email";
import { claimReceipt, listPendingReceipts } from "../pay/store";
import { supportedName } from "../pay/supported";
import { formatMoney } from "../sites/currency";
import { getSiteById } from "../sites/store";
import { escapeHtml } from "./html";

const BATCH_SIZE = 200;

function backendOrigin(): string {
  return process.env.PUBLIC_BACKEND_URL ?? process.env.PUBLIC_APP_URL ?? "http://localhost:3000";
}

function frontendOrigin(): string {
  return process.env.PUBLIC_FRONTEND_URL ?? "http://localhost:4321";
}

export interface ReceiptEmailInput {
  amount: number;
  currency: string;
  /** Who the supporter is giving to, as the widget named them. */
  recipient: string;
  manageToken: string;
}

/**
 * The supporter's receipt for one monthly payment. It goes out every month
 * because Stripe only sends receipts when the creator switches them on, and a charge
 * nobody remembers agreeing to turns into a dispute. The link is what lets the
 * supporter stop it without having to find us.
 */
export function receiptEmail(input: ReceiptEmailInput): { subject: string; html: string } {
  const amount = formatMoney(input.amount, input.currency);
  const manageUrl = `${backendOrigin()}/api/pay/manage?token=${encodeURIComponent(input.manageToken)}`;
  const origin = frontendOrigin();

  const lines = [
    `<img src="${origin}/brand/lockup-blue-green-2x.png" alt="quietjar" width="197" height="63" style="display:block;border:0;margin:0 0 32px" />`,
    `<p style="margin:0;font-size:24px;font-weight:600;color:#003399">Thank you for supporting ${escapeHtml(input.recipient)}</p>`,
    `<p style="margin:24px 0 0;font-size:15px;color:#374151">Your monthly donation of ${escapeHtml(amount)} went through. The same amount is charged once a month until you cancel.</p>`,
    `<p style="margin:32px 0 0;font-size:15px"><a href="${manageUrl}" style="color:#003399">Manage your donation</a></p>`,
    `<p style="margin:40px 0 0;font-size:13px;color:#6B7280">You can cancel at any time from that link. No further payments are taken after you cancel.</p>`,
  ];

  return {
    subject: `Your monthly donation to ${input.recipient}`,
    html: `<div style="max-width:520px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;line-height:1.5;color:#111827">${lines.join("")}</div>`,
  };
}

/**
 * Sends the receipt for every monthly payment that has not had one. No grace
 * period, unlike the creator's email: nothing the supporter types later
 * belongs in it. Claimed before sending, so each payment gets one receipt or
 * none, never two.
 */
export async function sendPendingReceipts(now = Date.now()): Promise<void> {
  const pending = await listPendingReceipts(BATCH_SIZE);
  for (const receipt of pending) {
    if (!(await claimReceipt(receipt.sessionId, now))) continue;
    try {
      const site = await getSiteById(receipt.siteId);
      if (!site) continue;
      const { subject, html } = receiptEmail({
        amount: receipt.amount,
        currency: receipt.currency,
        // A hosted page name is the creator's own text, and the subject is a
        // mail header: a newline in it would be a header injection.
        recipient: (await supportedName(site, null)).replace(/\s+/g, " "),
        manageToken: receipt.manageToken,
      });
      await sendEmail(receipt.email, subject, html);
    } catch (err) {
      console.error(`[notify/receipt] send failed for ${receipt.sessionId}:`, err);
    }
  }
}
