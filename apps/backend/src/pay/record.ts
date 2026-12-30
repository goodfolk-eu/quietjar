import type Stripe from "stripe";
import { activeGoalForSite, goalForSite } from "../goals/store";
import { getSiteByPublicKey } from "../sites/store";
import {
  type ChargeAmounts,
  chargeAmounts,
  invoicePaymentIntent,
  type StripeConfig,
  sendChargeReceipt,
  stripeConfigFromEnv,
} from "../stripe/client";
import { donationRef } from "./ref";
import { recordDonation } from "./store";
import { getSubscription, saveSubscription } from "./subscriptions";

function idOf(value: string | { id: string } | null | undefined): string | null {
  if (!value) return null;
  return typeof value === "string" ? value : value.id;
}

/**
 * The settled figures are read back rather than computed: Stripe's processing
 * fee depends on how the supporter paid. A donation Stripe cannot tell us about
 * still records, with the figures left unknown rather than guessed; the settle
 * sweep and `backfill-donation.ts` fill them in later.
 */
async function settledAmounts(
  config: StripeConfig | undefined,
  accountId: string,
  paymentIntentId: string | null,
): Promise<ChargeAmounts | null> {
  if (!config || paymentIntentId === null) return null;
  return chargeAmounts(config, accountId, paymentIntentId).catch(() => null);
}

/** A monthly session is paid through its first invoice, which holds the payment intent. */
async function sessionPaymentIntent(
  config: StripeConfig | undefined,
  session: Stripe.Checkout.Session,
  accountId: string,
): Promise<string | null> {
  if (session.mode !== "subscription") return idOf(session.payment_intent);
  const invoiceId = idOf(session.invoice);
  if (!config || invoiceId === null) return null;
  return invoicePaymentIntent(config, accountId, invoiceId).catch(() => null);
}

/**
 * The site key rides on the session metadata because the connected account on
 * its own does not say which of the creator's sites the donation came from.
 *
 * Shared by the webhook and the backfill command, so a donation recovered by
 * hand is stored exactly like one that arrived on its own. The first payment
 * of a monthly donation comes through here too: it is keyed by the session,
 * so the name and message from the thank-you step still find it.
 */
export async function recordCompletedDonation(
  session: Stripe.Checkout.Session,
  accountId: string | undefined,
): Promise<void> {
  if (session.payment_status !== "paid") return;
  const siteKey = session.metadata?.quietjar_site;
  if (!siteKey || !accountId || session.amount_total === null || session.currency === null) return;

  const site = await getSiteByPublicKey(siteKey);
  if (!site) return;

  // Ownership is re-checked rather than trusted from the metadata, but an
  // archived goal is still recorded: the donation was made toward it, and
  // archiving hides a goal rather than rewriting what it raised.
  const goalId = session.metadata?.quietjar_goal;
  const goal = goalId ? await goalForSite(goalId, site.id) : null;

  const subscriptionId = session.mode === "subscription" ? idOf(session.subscription) : null;
  const customerId = idOf(session.customer);
  if (subscriptionId !== null && customerId !== null) {
    await saveSubscription({
      id: subscriptionId,
      siteId: site.id,
      accountId,
      customerId,
      goalId: goal?.id ?? null,
    });
  }

  const config = stripeConfigFromEnv();
  const paymentIntentId = await sessionPaymentIntent(config, session, accountId);
  const settled = await settledAmounts(config, accountId, paymentIntentId);
  const email = session.customer_details?.email ?? null;

  const recorded = await recordDonation({
    siteId: site.id,
    accountId,
    sessionId: session.id,
    paymentIntentId,
    amount: session.amount_total,
    currency: session.currency,
    applicationFee: settled?.applicationFee ?? null,
    processingFee: settled?.processingFee ?? null,
    email,
    net: settled?.net ?? null,
    goalId: goal?.id ?? null,
    ref: donationRef(session.metadata?.quietjar_ref),
    monthly: subscriptionId !== null,
    subscriptionId,
  });

  // Monthly supporters get our own receipt, which carries the link to cancel.
  // Only the first delivery sends, so a redelivered webhook cannot send twice.
  if (recorded && site.receipts && subscriptionId === null && config && paymentIntentId && email) {
    await sendChargeReceipt(config, accountId, paymentIntentId, email).catch((err: unknown) => {
      console.error(`[pay/receipt] could not send the receipt for ${session.id}:`, err);
    });
  }
}

/**
 * A later payment of a monthly donation. The first one is recorded from its
 * checkout session instead, so only the renewals are taken here.
 *
 * It counts toward the goal the supporter signed up under for as long as that
 * goal is live; once it is archived the money still arrives, toward no goal.
 * The creator heard about the donation when it started, so a renewal is not
 * announced again.
 */
export async function recordMonthlyPayment(
  invoice: Stripe.Invoice,
  accountId: string | undefined,
): Promise<void> {
  if (invoice.billing_reason !== "subscription_cycle" || !accountId) return;
  const details = invoice.parent?.subscription_details;
  const siteKey = details?.metadata?.quietjar_site;
  const subscriptionId = details ? idOf(details.subscription) : null;
  const invoiceId = invoice.id;
  if (!siteKey || subscriptionId === null || !invoiceId || invoice.amount_paid <= 0) return;

  const site = await getSiteByPublicKey(siteKey);
  if (!site) return;

  // The row is written with the first payment. Should that webhook have been
  // lost, the invoice carries enough to rebuild it, so the supporter still
  // gets a working link to cancel.
  let subscription = await getSubscription(subscriptionId);
  const customerId = idOf(invoice.customer);
  if (!subscription && customerId !== null) {
    const goalId = details?.metadata?.quietjar_goal;
    const goal = goalId ? await goalForSite(goalId, site.id) : null;
    await saveSubscription({
      id: subscriptionId,
      siteId: site.id,
      accountId,
      customerId,
      goalId: goal?.id ?? null,
    });
    subscription = await getSubscription(subscriptionId);
  }

  const goal = subscription?.goalId ? await activeGoalForSite(subscription.goalId, site.id) : null;

  const config = stripeConfigFromEnv();
  const paymentIntentId = config
    ? await invoicePaymentIntent(config, accountId, invoiceId).catch(() => null)
    : null;
  const settled = await settledAmounts(config, accountId, paymentIntentId);

  await recordDonation({
    siteId: site.id,
    accountId,
    sessionId: invoiceId,
    paymentIntentId,
    amount: invoice.amount_paid,
    currency: invoice.currency,
    applicationFee: settled?.applicationFee ?? null,
    processingFee: settled?.processingFee ?? null,
    email: invoice.customer_email,
    net: settled?.net ?? null,
    goalId: goal?.id ?? null,
    ref: donationRef(details?.metadata?.quietjar_ref),
    monthly: true,
    subscriptionId,
    notifyCreator: false,
  });
}
