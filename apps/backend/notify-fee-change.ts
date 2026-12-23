/**
 * Tells every creator with a payment account about the move to a 0% platform
 * fee, ahead of the switch. It goes out as a service email rather than through
 * the product-updates list, because it changes what each creator is charged.
 *
 * Usage: bun notify-fee-change.ts <switch-date> [--dry-run]
 * The switch date is printed as given, for example "12 January 2027".
 */
import { sendEmail } from "./src/email";
import { escapeHtml } from "./src/notify/html";
import { listConnectionOwners } from "./src/stripe/store";

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const switchDate = args.filter((arg) => arg !== "--dry-run").join(" ");
if (!switchDate) {
  console.error("Usage: bun notify-fee-change.ts <switch-date> [--dry-run]");
  process.exit(1);
}

const frontend = process.env.PUBLIC_FRONTEND_URL ?? "http://localhost:4321";
const date = escapeHtml(switchDate);

const paragraphs = [
  `On ${date}, QuietJar stops charging a platform fee. We no longer take 5% of each donation, and the €0.50 minimum goes away.`,
  "Stripe's payment processing cost now comes out of each donation, so what you receive depends on how your supporter paid. Your supporters still pay exactly the amount they choose.",
  "QuietJar is run by the Goodfolk foundation, a non-profit. You can choose to give part of each donation to keep it running. Your account starts at 2%, and you can change it to any whole percentage, including 0%, on your payout page.",
  `To make this work, your payment account moves to a regular Stripe account with its own Stripe Dashboard. After ${date}, open your payout page once and set up payments again. If you sign in with an existing Stripe login, Stripe can reuse your verified details. Until you do, your widget does not take donations.`,
  "Anything left on your current balance is paid out to your bank automatically.",
  `Our terms of service are updated for the new model and apply from ${date}: <a href="${frontend}/en/legal/terms/" style="color:#003399">read the updated terms</a>.`,
];

const html = `<div style="max-width:520px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;line-height:1.5;color:#111827">${[
  `<img src="${frontend}/brand/lockup-blue-green-2x.png" alt="quietjar" width="197" height="63" style="display:block;border:0;margin:0 0 32px" />`,
  `<p style="margin:0;font-size:24px;font-weight:600;color:#003399">QuietJar is moving to a 0% platform fee</p>`,
  ...paragraphs.map((text) => `<p style="margin:24px 0 0;font-size:15px;color:#374151">${text}</p>`),
  `<p style="margin:32px 0 0;font-size:15px"><a href="${frontend}/en/dashboard/payout/" style="color:#003399">Open your payout page</a></p>`,
  `<p style="margin:40px 0 0;font-size:13px;color:#6B7280">Questions? Write to <a href="mailto:hello@quietjar.com" style="color:#6B7280">hello@quietjar.com</a>.</p>`,
].join("")}</div>`;

const subject = "QuietJar is moving to a 0% platform fee";
const owners = await listConnectionOwners();

if (dryRun) {
  console.log(`Would email ${owners.length} creators:`);
  for (const owner of owners) console.log(`  ${owner.email} (${owner.accountId})`);
  console.log(`\nSubject: ${subject}\n\n${paragraphs.join("\n\n").replace(/<[^>]*>/g, "")}`);
  process.exit(0);
}

let failed = 0;
for (const owner of owners) {
  try {
    await sendEmail(owner.email, subject, html);
    console.log(`Sent to ${owner.email}`);
  } catch (err) {
    failed += 1;
    console.error(`Could not email ${owner.email}:`, err);
  }
}
console.log(`Done: ${owners.length - failed} sent, ${failed} failed.`);
process.exit(failed > 0 ? 1 : 0);
