import { Elysia, t } from "elysia";
import { activeGoalForSite } from "../goals/store";
import { toMinorUnits } from "../sites/currency";
import { getSiteByPublicKey } from "../sites/store";
import {
  createDonationSession,
  createPortalConfiguration,
  createPortalSession,
  isMissingAccount,
  isTestMode,
  publishableKeyFromEnv,
  retrieveDonationSession,
  stripeConfigFromEnv,
} from "../stripe/client";
import {
  getConnectionByUserId,
  getPortalConfiguration,
  savePortalConfiguration,
} from "../stripe/store";
import {
  callerIp,
  detailsPerIp,
  isValidAmount,
  MAX_MESSAGE_LENGTH,
  MAX_NAME_LENGTH,
  managePerIp,
  sessionsPerIp,
  sessionsPerSite,
  statusPerIp,
} from "./limits";
import { isAllowedOrigin, isAllowedReturnUrl, type OriginPolicy } from "./origin";
import { donationRef } from "./ref";
import { getDonationBySessionId, saveDonationDetails } from "./store";
import { getSubscriptionByToken } from "./subscriptions";
import { supportedName } from "./supported";

/** The dashboard serves the widget editor, whose preview is a real widget. */
function dashboardOrigin(): string {
  return process.env.PUBLIC_FRONTEND_URL ?? "http://localhost:4321";
}

/** A bare page for a manage link that cannot be followed: it opens in a browser tab. */
function manageError(status: number, message: string): Response {
  const html = `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>QuietJar</title><p style="font:16px system-ui,sans-serif;max-width:32rem;margin:4rem auto;padding:0 1rem">${message}</p>`;
  return new Response(html, {
    status,
    headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" },
  });
}

/**
 * Public routes: called by the widget from any creator's website, with no
 * session and no credentials. See the CORS origin function in `index.ts`.
 */
export const payRoutes = new Elysia({ prefix: "/api/pay" })
  .post(
    "/session",
    async ({ request, set, body }) => {
      const config = stripeConfigFromEnv();
      const publishableKey = publishableKeyFromEnv();
      if (!config || !publishableKey) {
        set.status = 503;
        return { error: "stripe_not_configured" };
      }

      const site = await getSiteByPublicKey(body.site);
      if (!site) {
        set.status = 404;
        return { error: "unknown_site" };
      }

      const policy: OriginPolicy = {
        allowLocalhost: isTestMode(config),
        dashboardOrigin: dashboardOrigin(),
      };
      const origin = request.headers.get("origin");
      if (!isAllowedOrigin(origin, site.siteUrls, policy)) {
        set.status = 403;
        return { error: "origin_not_allowed" };
      }
      if (!isAllowedReturnUrl(body.returnUrl, site.siteUrls, policy)) {
        set.status = 400;
        return { error: "invalid_return_url" };
      }
      // The widget may run on a snippet older than the current minimum, so the
      // refusal carries what it needs to correct itself.
      if (body.amount < site.minAmount) {
        set.status = 400;
        return { error: "below_minimum", minimum: site.minAmount, currency: site.currency };
      }
      if (!isValidAmount(body.amount, site.currency)) {
        set.status = 400;
        return { error: "invalid_amount" };
      }

      const now = Date.now();
      if (!sessionsPerIp.take(callerIp(request), now) || !sessionsPerSite.take(site.id, now)) {
        set.status = 429;
        return { error: "rate_limited" };
      }

      const connection = await getConnectionByUserId(site.userId);
      if (!connection) {
        set.status = 409;
        return { error: "not_connected" };
      }
      if (connection.onboarding?.identity !== "done") {
        set.status = 409;
        return { error: "payments_not_enabled" };
      }

      // A stale or archived goal id in a snippet must never cost a supporter
      // their payment, so the attribution is dropped and the session goes on.
      // The ownership check is also what stops one site pointing its widget at
      // another site's goal.
      const goal = body.goal ? await activeGoalForSite(body.goal, site.id) : null;

      try {
        const session = await createDonationSession(config, {
          accountId: connection.accountId,
          amount: toMinorUnits(body.amount),
          currency: site.currency,
          returnUrl: body.returnUrl,
          siteKey: site.publicKey,
          goalId: goal?.id ?? null,
          ref: donationRef(body.ref),
          productName: `Support for ${await supportedName(site, origin)}`,
          monthly: body.monthly === true,
          contribution: site.contribution,
        });
        return {
          sessionId: session.id,
          clientSecret: session.clientSecret,
          publishableKey,
          account: connection.accountId,
          currency: site.currency,
        };
      } catch (err) {
        if (isMissingAccount(err)) {
          set.status = 409;
          return { error: "not_connected" };
        }
        console.error("[pay/session] session creation failed:", err);
        set.status = 502;
        return { error: "stripe_request_failed" };
      }
    },
    {
      body: t.Object({
        site: t.String({ minLength: 1, maxLength: 64 }),
        amount: t.Number(),
        returnUrl: t.String({ minLength: 1, maxLength: 2048 }),
        goal: t.Optional(t.String({ maxLength: 64 })),
        monthly: t.Optional(t.Boolean()),
        // Unvalidated on purpose: a schema error here would refuse the payment.
        ref: t.Optional(t.Unknown()),
      }),
    },
  )
  // The widget calls this after a redirect payment method returns the supporter
  // to the page. Our own record is written by the webhook, which can trail the
  // redirect or never arrive, so with the site key in hand the answer is also
  // asked straight from Stripe. Paid is only ever reported once the money is
  // certain; a failed or cancelled attempt stays quiet.
  .get(
    "/status",
    async ({ query, request, set }) => {
      const donation = await getDonationBySessionId(query.session);
      if (donation) {
        return {
          status: "paid" as const,
          amount: donation.amount,
          currency: donation.currency,
          monthly: donation.monthly,
        };
      }
      if (!query.site) return { status: "pending" as const };
      if (!statusPerIp.take(callerIp(request))) {
        set.status = 429;
        return { error: "rate_limited" };
      }
      const site = await getSiteByPublicKey(query.site);
      if (!site) return { status: "pending" as const };
      const connection = await getConnectionByUserId(site.userId);
      const config = stripeConfigFromEnv();
      if (!connection || !config) return { status: "pending" as const };
      const session = await retrieveDonationSession(config, connection.accountId, query.session);
      if (session?.payment_status !== "paid") return { status: "pending" as const };
      return {
        status: "paid" as const,
        amount: session.amount_total ?? 0,
        currency: session.currency ?? site.currency,
        monthly: session.mode === "subscription",
      };
    },
    {
      query: t.Object({
        session: t.String({ minLength: 1, maxLength: 128 }),
        site: t.Optional(t.String({ minLength: 1, maxLength: 64 })),
      }),
    },
  )
  // The thank-you step's optional name and message. Keyed by the checkout
  // session the supporter's own payment just created; the webhook may still
  // be on its way, so existence is not checked and the first submit wins.
  .post(
    "/details",
    async ({ request, set, body }) => {
      if (!detailsPerIp.take(callerIp(request))) {
        set.status = 429;
        return { error: "rate_limited" };
      }
      const name = (body.name ?? "").trim();
      const message = (body.message ?? "").trim();
      await saveDonationDetails({
        sessionId: body.session,
        name: name === "" ? null : name,
        message: message === "" ? null : message,
      });
      return { ok: true };
    },
    {
      body: t.Object({
        session: t.String({ minLength: 1, maxLength: 512 }),
        name: t.Optional(t.String({ maxLength: MAX_NAME_LENGTH })),
        message: t.Optional(t.String({ maxLength: MAX_MESSAGE_LENGTH })),
      }),
    },
  )
  // The "manage your donation" link in the supporter's receipt. The token is
  // the only credential, so it opens a fresh portal session on every visit
  // rather than handing out a portal URL that would expire in the inbox.
  .get(
    "/manage",
    async ({ query, request }) => {
      if (!managePerIp.take(callerIp(request))) {
        return manageError(429, "Too many attempts. Try again in a minute.");
      }
      const config = stripeConfigFromEnv();
      const subscription = await getSubscriptionByToken(query.token);
      if (!config || !subscription) {
        return manageError(404, "This link does not work. Check that you copied all of it.");
      }
      try {
        let configuration = await getPortalConfiguration(subscription.accountId);
        if (configuration === null) {
          configuration = await createPortalConfiguration(config, subscription.accountId);
          await savePortalConfiguration(subscription.accountId, configuration);
        }
        const url = await createPortalSession(config, {
          accountId: subscription.accountId,
          customerId: subscription.customerId,
          configuration,
        });
        return Response.redirect(url, 303);
      } catch (err) {
        console.error("[pay/manage] portal session failed:", err);
        return manageError(502, "Something went wrong. Please try again later.");
      }
    },
    {
      query: t.Object({ token: t.String({ minLength: 1, maxLength: 128 }) }),
    },
  );
