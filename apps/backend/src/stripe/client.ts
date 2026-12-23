import Stripe from "stripe";
import { hostedPageOrigin } from "../hosted/url";
import { contributionAmount } from "../pay/contribution";
import { returnUrlWithMarker, walletDomains } from "../pay/origin";

export interface StripeConfig {
  secretKey: string;
}

export function stripeConfigFromEnv(): StripeConfig | undefined {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey) return undefined;
  return { secretKey };
}

export function webhookSecretFromEnv(): string | undefined {
  return process.env.STRIPE_WEBHOOK_SECRET;
}

let client: Stripe | undefined;

export function stripeClient(config: StripeConfig): Stripe {
  if (!client) {
    // Bun ships fetch but not every node:http edge case the default client uses.
    client = new Stripe(config.secretKey, { httpClient: Stripe.createFetchHttpClient() });
  }
  return client;
}

/**
 * v2 accounts return a narrow projection by default; anything else has to be
 * asked for explicitly. Every read here drives the onboarding steps, so it
 * needs the merchant configuration for capability statuses and the
 * requirements for the errors behind them.
 */
const INCLUDE = ["configuration.merchant", "requirements"] as const;

/** Every capability name the v2 merchant configuration accepts. */
export type MerchantCapability =
  keyof NonNullable<Stripe.V2.Core.AccountUpdateParams.Configuration.Merchant.Capabilities>;

export type V2Account = Stripe.V2.Core.Account;

export interface CreateAccountInput {
  country: string;
  email: string;
  entityType: "individual" | "company";
  currency: string;
  /** Null leaves Stripe to ask for a website during onboarding. */
  businessUrl: string | null;
}

/**
 * Create a connected account with its own full Stripe Dashboard. Stripe bills
 * its processing fees to the creator directly and carries the risk of a
 * negative balance, so the application fee only ever holds the creator's
 * chosen contribution. The Express dashboard cannot do this: it requires the
 * platform to collect both fees and losses.
 */
export async function createConnectedAccount(
  config: StripeConfig,
  input: CreateAccountInput,
): Promise<V2Account> {
  return stripeClient(config).v2.core.accounts.create({
    contact_email: input.email,
    dashboard: "full",
    // Without an entity type Stripe opens onboarding by asking the creator to
    // pick one (BV, eenmanszaak, ...). We ask a plainer question up front and
    // pass the answer through, so that screen never appears.
    identity: { country: input.country.toLowerCase(), entity_type: input.entityType },
    configuration: {
      // Payouts are not requestable: the merchant configuration carries them,
      // and the account reports their status under stripe_balance.payouts.
      // Direct charges never move money between accounts, so no recipient
      // configuration is needed.
      merchant: {
        // Prefilled so Stripe stops asking each creator to pick an industry.
        // Card network classification only; it has no bearing on tax.
        mcc: "5815",
        // Link needs no country gate and adds no verification requirements,
        // unlike the local methods requested later from the payout page.
        capabilities: { card_payments: { requested: true }, link_payments: { requested: true } },
      },
    },
    defaults: {
      // The creator already told us both of these on the payout page, so
      // onboarding opens with them settled rather than asking again.
      currency: input.currency,
      responsibilities: { fees_collector: "stripe", losses_collector: "stripe" },
      profile: {
        ...(input.businessUrl ? { business_url: input.businessUrl } : {}),
        product_description: "Tips from supporters, collected with QuietJar.",
      },
    },
    include: [...INCLUDE],
  });
}

export function retrieveAccount(config: StripeConfig, accountId: string): Promise<V2Account> {
  return stripeClient(config).v2.core.accounts.retrieve(accountId, { include: [...INCLUDE] });
}

/**
 * Ask Stripe to enable the local payment methods the account's country allows.
 *
 * Only iDEAL adds verification requirements of its own (a tax ID for sole
 * proprietors), which the next onboarding link collects. The rest need nothing
 * beyond what card payments already asked for, so they ride along on the same
 * request rather than each earning an onboarding step.
 */
export function requestLocalPaymentCapabilities(
  config: StripeConfig,
  accountId: string,
  capabilities: readonly MerchantCapability[],
): Promise<V2Account> {
  const requested = Object.fromEntries(capabilities.map((name) => [name, { requested: true }]));
  return stripeClient(config).v2.core.accounts.update(accountId, {
    configuration: { merchant: { capabilities: requested } },
    include: [...INCLUDE],
  });
}

/**
 * Keeps the website Stripe shows supporters in step with the creator's
 * settings: it is only sent once at account creation otherwise, and a creator
 * who starts on their hosted page and adds a site later would keep showing the
 * hosted page. Best-effort, like the wallet registration: a failure only
 * leaves the old URL in place.
 */
export async function updateBusinessUrl(
  config: StripeConfig,
  accountId: string,
  businessUrl: string,
): Promise<void> {
  try {
    await stripeClient(config).v2.core.accounts.update(accountId, {
      defaults: { profile: { business_url: businessUrl } },
    });
  } catch (err) {
    console.error(`[stripe/profile] could not update business URL for ${accountId}:`, err);
  }
}

/**
 * True when the stored account no longer exists or is no longer ours. Stripe
 * answers 403 rather than 404 for an account deleted from the dashboard.
 */
export function isMissingAccount(err: unknown): boolean {
  if (!(err instanceof Stripe.errors.StripeError)) return false;
  return err.statusCode === 403 || err.statusCode === 404;
}

export interface OnboardingLinkInput {
  accountId: string;
  refreshUrl: string;
  returnUrl: string;
  /**
   * `currently_due` keeps the form as short as Stripe allows. `eventually_due`
   * pulls in requirements that are not blocking yet, which is the only way to
   * make Stripe ask for a bank account before payouts are actually due.
   */
  fields: "currently_due" | "eventually_due";
}

export async function createOnboardingLink(
  config: StripeConfig,
  input: OnboardingLinkInput,
): Promise<string> {
  const link = await stripeClient(config).v2.core.accountLinks.create({
    account: input.accountId,
    use_case: {
      type: "account_onboarding",
      account_onboarding: {
        configurations: ["merchant"],
        collection_options: { fields: input.fields },
        refresh_url: input.refreshUrl,
        return_url: input.returnUrl,
      },
    },
  });
  return link.url;
}

/**
 * Puts an account back on Stripe's own daily payouts, so a balance left on an
 * account the creator no longer reaches through QuietJar still arrives at
 * their bank.
 */
export async function setDailyPayouts(config: StripeConfig, accountId: string): Promise<void> {
  await stripeClient(config).balanceSettings.update(
    { payments: { payouts: { schedule: { interval: "daily" } } } },
    { stripeAccount: accountId },
  );
}

/**
 * What the fee switch needs to know about an old account: whether it is still
 * an Express account, and whether it has monthly donations that would keep
 * charging after it is disconnected. Null when Stripe no longer has it.
 */
export async function legacyAccountState(
  config: StripeConfig,
  accountId: string,
): Promise<{ express: boolean; runningSubscriptions: number } | null> {
  const client = stripeClient(config);
  let account: Stripe.Account;
  try {
    account = await client.accounts.retrieve(accountId);
  } catch (err) {
    if (isMissingAccount(err)) return null;
    throw err;
  }
  let runningSubscriptions = 0;
  for await (const subscription of client.subscriptions.list(
    { status: "all" },
    { stripeAccount: accountId },
  )) {
    if (subscription.status !== "canceled" && subscription.status !== "incomplete_expired") {
      runningSubscriptions += 1;
    }
  }
  return {
    express: account.controller?.stripe_dashboard?.type === "express",
    runningSubscriptions,
  };
}

export interface PayoutBalance {
  /** Minor units that can be paid out now. */
  available: number;
  /** Minor units still settling, which become available later. */
  pending: number;
  currency: string;
}

/**
 * The balance in the creator's collecting currency. Stripe converts charges in
 * a currency the account cannot settle into its default one, so when a creator
 * has switched currency since onboarding the balance may hold only that one.
 */
export async function retrieveBalance(
  config: StripeConfig,
  accountId: string,
  currency: string,
): Promise<PayoutBalance> {
  const balance = await stripeClient(config).balance.retrieve({}, { stripeAccount: accountId });
  const settled =
    balance.available.find((entry) => entry.currency === currency)?.currency ??
    balance.available[0]?.currency ??
    currency;
  const sum = (entries: ReadonlyArray<{ amount: number; currency: string }>) =>
    entries
      .filter((entry) => entry.currency === settled)
      .reduce((total, entry) => total + entry.amount, 0);
  return { available: sum(balance.available), pending: sum(balance.pending), currency: settled };
}

export interface ChargeAmounts {
  /** What the creator keeps, after processing and their contribution. */
  net: number | null;
  /** The creator's contribution to QuietJar, collected as the application fee. */
  applicationFee: number | null;
  /** What Stripe charged the creator to process the payment. */
  processingFee: number | null;
}

function feeOfType(transaction: Stripe.BalanceTransaction | null, type: string): number | null {
  const details = transaction?.fee_details.filter((detail) => detail.type === type) ?? [];
  if (details.length === 0) return null;
  return details.reduce((total, detail) => total + detail.amount, 0);
}

/**
 * What a direct charge settled to, read from the connected account's balance
 * transaction. Stripe's fee depends on the payment method the supporter chose,
 * so it is only known once the charge exists.
 */
export async function chargeAmounts(
  config: StripeConfig,
  accountId: string,
  paymentIntentId: string,
): Promise<ChargeAmounts> {
  const intent = await stripeClient(config).paymentIntents.retrieve(
    paymentIntentId,
    { expand: ["latest_charge.balance_transaction"] },
    { stripeAccount: accountId },
  );
  const charge = typeof intent.latest_charge === "object" ? intent.latest_charge : null;
  const transaction =
    charge && typeof charge.balance_transaction === "object" ? charge.balance_transaction : null;
  if (!transaction) return { net: null, applicationFee: null, processingFee: null };
  return {
    net: transaction.net,
    applicationFee: feeOfType(transaction, "application_fee") ?? 0,
    processingFee: feeOfType(transaction, "stripe_fee") ?? 0,
  };
}

/**
 * Has Stripe email the supporter its receipt for a payment. The receipt
 * setting itself lives in the creator's Stripe Dashboard and has no API, but
 * setting the receipt email on a charge makes Stripe send one in live mode
 * whatever that setting says. Test payments never get one.
 */
export async function sendChargeReceipt(
  config: StripeConfig,
  accountId: string,
  paymentIntentId: string,
  email: string,
): Promise<void> {
  const client = stripeClient(config);
  const intent = await client.paymentIntents.retrieve(
    paymentIntentId,
    {},
    { stripeAccount: accountId },
  );
  const chargeId =
    typeof intent.latest_charge === "string" ? intent.latest_charge : intent.latest_charge?.id;
  if (!chargeId) return;
  await client.charges.update(chargeId, { receipt_email: email }, { stripeAccount: accountId });
}

/**
 * Live payment status for a redirect return. The session was created on the
 * connected account, so the retrieval needs its id; a session we cannot read
 * (wrong account, unknown id) reads as unresolved.
 */
export async function retrieveDonationSession(
  config: StripeConfig,
  accountId: string,
  sessionId: string,
): Promise<Stripe.Checkout.Session | null> {
  try {
    return await stripeClient(config).checkout.sessions.retrieve(
      sessionId,
      {},
      { stripeAccount: accountId },
    );
  } catch {
    return null;
  }
}

/**
 * Registers the creator's site with Stripe so wallets can appear in the
 * payment sheet. Without this Apple Pay, Google Pay and Link are hidden and
 * the supporter only ever sees cards and iDEAL. The hosted page origin is
 * registered for every account, since every creator has a hosted page.
 *
 * The registration belongs to the connected account, because a direct charge
 * makes the creator the merchant of record. Creating a domain that already
 * exists returns the existing one, so this is safe to call on every sync, and
 * a failure is only ever a missing wallet -- never a blocked payment -- so it
 * is logged rather than raised.
 */
export async function registerWalletDomains(
  config: StripeConfig,
  accountId: string,
  siteUrls: string[],
): Promise<void> {
  const client = stripeClient(config);
  const hostedOrigin = hostedPageOrigin();
  const domains = new Set(walletDomains(hostedOrigin ? [...siteUrls, hostedOrigin] : siteUrls));
  for (const domain of domains) {
    try {
      await client.paymentMethodDomains.create(
        { domain_name: domain },
        { stripeAccount: accountId },
      );
    } catch (err) {
      console.error(`[stripe/wallets] could not register ${domain}:`, err);
    }
  }
}

export async function constructWebhookEvent(
  config: StripeConfig,
  payload: string,
  signature: string,
  secret: string,
): Promise<Stripe.Event> {
  return stripeClient(config).webhooks.constructEventAsync(payload, signature, secret);
}

export function publishableKeyFromEnv(): string | undefined {
  return process.env.STRIPE_PUBLISHABLE_KEY;
}

/** True when the platform is running against test keys. */
export function isTestMode(config: StripeConfig): boolean {
  return config.secretKey.startsWith("sk_test_") || config.secretKey.startsWith("rk_test_");
}

export interface DonationSessionInput {
  accountId: string;
  /** Amount in the currency's minor units. */
  amount: number;
  currency: string;
  /** The page the supporter is on; Stripe returns them here after a redirect. */
  returnUrl: string;
  siteKey: string;
  /** Goal the donation counts toward, when the widget named a usable one. */
  goalId: string | null;
  productName: string;
  /** Charges the same amount again every month until the supporter cancels. */
  monthly: boolean;
  /** Whole percentage of the donation the creator contributes to QuietJar. */
  contribution: number;
}

/**
 * A Checkout Session in `elements` mode: Stripe owns the totals and the payment
 * method logic, the widget mounts the Payment Element against the client
 * secret. Created on the connected account so the creator is the merchant of
 * record and the funds land in their balance.
 *
 * A monthly donation is a subscription session. Stripe then only offers the
 * methods that can charge again later, and the metadata rides on the
 * subscription so every later invoice still says which site it belongs to.
 */
export async function createDonationSession(
  config: StripeConfig,
  input: DonationSessionInput,
): Promise<{ id: string; clientSecret: string }> {
  const fee = contributionAmount(input.amount, input.contribution);
  const metadata = {
    quietjar_site: input.siteKey,
    ...(input.goalId === null ? {} : { quietjar_goal: input.goalId }),
  };
  const session = await stripeClient(config).checkout.sessions.create(
    {
      ui_mode: "elements",
      mode: input.monthly ? "subscription" : "payment",
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: input.currency,
            unit_amount: input.amount,
            product_data: { name: input.productName },
            ...(input.monthly ? { recurring: { interval: "month" as const } } : {}),
          },
        },
      ],
      // A monthly donation carries a percentage rather than an amount, so a
      // later change to the contribution can be applied to the subscription.
      ...(input.monthly
        ? {
            subscription_data: {
              metadata,
              ...(input.contribution > 0 ? { application_fee_percent: input.contribution } : {}),
            },
          }
        : {
            payment_intent_data: {
              metadata,
              ...(fee > 0 ? { application_fee_amount: fee } : {}),
            },
          }),
      metadata,
      return_url: returnUrlWithMarker(input.returnUrl),
    },
    { stripeAccount: input.accountId },
  );

  if (!session.client_secret) {
    throw new Error("Checkout Session was created without a client secret");
  }
  return { id: session.id, clientSecret: session.client_secret };
}

/**
 * Applies a new contribution to every running monthly donation on the account,
 * so each later invoice takes the current percentage. An empty value removes
 * the fee entirely, which is what 0% means.
 */
export async function updateSubscriptionContributions(
  config: StripeConfig,
  accountId: string,
  contribution: number,
): Promise<void> {
  const client = stripeClient(config);
  for await (const subscription of client.subscriptions.list(
    { status: "all" },
    { stripeAccount: accountId },
  )) {
    if (subscription.status === "canceled" || subscription.status === "incomplete_expired") {
      continue;
    }
    await client.subscriptions.update(
      subscription.id,
      { application_fee_percent: contribution > 0 ? contribution : "" },
      { stripeAccount: accountId },
    );
  }
}

/**
 * The payment intent behind a paid invoice. Invoices stopped naming it
 * directly; it now sits in the payments list, which Stripe leaves out unless
 * asked for.
 */
export async function invoicePaymentIntent(
  config: StripeConfig,
  accountId: string,
  invoiceId: string,
): Promise<string | null> {
  const invoice = await stripeClient(config).invoices.retrieve(
    invoiceId,
    { expand: ["payments"] },
    { stripeAccount: accountId },
  );
  for (const entry of invoice.payments?.data ?? []) {
    const intent = entry.payment.payment_intent;
    if (entry.status === "paid" && intent) return typeof intent === "string" ? intent : intent.id;
  }
  return null;
}

/**
 * A customer portal configuration on the connected account that only lets a
 * supporter see and cancel their monthly donation. Subscriptions live on the
 * connected account, so the platform's own portal settings never reach them.
 */
export async function createPortalConfiguration(
  config: StripeConfig,
  accountId: string,
): Promise<string> {
  const configuration = await stripeClient(config).billingPortal.configurations.create(
    {
      features: {
        subscription_cancel: { enabled: true, mode: "immediately" },
        invoice_history: { enabled: true },
      },
    },
    { stripeAccount: accountId },
  );
  return configuration.id;
}

/** Portal sessions expire within minutes, so one is made for every visit. */
export async function createPortalSession(
  config: StripeConfig,
  input: { accountId: string; customerId: string; configuration: string },
): Promise<string> {
  const session = await stripeClient(config).billingPortal.sessions.create(
    { customer: input.customerId, configuration: input.configuration },
    { stripeAccount: input.accountId },
  );
  return session.url;
}

/**
 * The country the creator onboarded with. `identity` is outside the default
 * projection, so it has to be asked for explicitly.
 */
export async function retrieveAccountCountry(
  config: StripeConfig,
  accountId: string,
): Promise<string | undefined> {
  const account = await stripeClient(config).v2.core.accounts.retrieve(accountId, {
    include: ["identity"],
  });
  return account.identity?.country ?? undefined;
}
