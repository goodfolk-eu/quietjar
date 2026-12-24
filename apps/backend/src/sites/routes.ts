import { Elysia, t } from "elysia";
import { auth } from "../auth";
import { defaultDisplayName, ensureHostedPage, getHostedPageBySiteId } from "../hosted/store";
import { businessUrlFor, hostedPageUrl } from "../hosted/url";
import { isValidAmount } from "../pay/limits";
import {
  registerWalletDomains,
  stripeConfigFromEnv,
  updateBusinessUrl,
  updateSubscriptionContributions,
} from "../stripe/client";
import { getConnectionByUserId } from "../stripe/store";
import {
  amountBounds,
  type Country,
  DEFAULT_CURRENCY,
  isSupportedCountry,
  isSupportedCurrency,
  SUPPORTED_COUNTRIES,
  SUPPORTED_CURRENCIES,
} from "./currency";
import {
  createSite,
  type EntityType,
  getSiteByUserId,
  updateContribution,
  updateMinAmount,
  updateReceipts,
  updateSite,
} from "./store";
import { MAX_SITE_URLS, normalizeSiteUrls } from "./url";

async function sessionUser(
  request: Request,
): Promise<{ id: string; name?: string | null; email: string } | null> {
  const session = await auth.api.getSession({ headers: request.headers });
  return session?.user ?? null;
}

const ENTITY_TYPES: EntityType[] = ["individual", "company"];

function isEntityType(value: unknown): value is EntityType {
  return typeof value === "string" && ENTITY_TYPES.includes(value as EntityType);
}

export const siteRoutes = new Elysia({ prefix: "/api/sites" })
  .get("/current", async ({ request, set }) => {
    const user = await sessionUser(request);
    if (!user) {
      set.status = 401;
      return { error: "unauthorized" };
    }
    const userId = user.id;
    // Created on first read: every signed-in creator needs a key before the
    // dashboard can show them a snippet. Country is unknown at this point, so
    // the currency starts on the default and follows the country once picked.
    const existing = await getSiteByUserId(userId);
    const site = existing ?? (await createSite({ userId, currency: DEFAULT_CURRENCY }));
    const page = await ensureHostedPage(site.id, defaultDisplayName(user));
    // The country and entity type are baked into the Stripe account at
    // creation and cannot be changed afterwards, so the dashboard needs to know
    // whether to render them as fields or as a summary.
    const connection = await getConnectionByUserId(userId);
    return {
      site: {
        publicKey: site.publicKey,
        currency: site.currency,
        siteUrls: site.siteUrls,
        country: site.country,
        entityType: site.entityType,
        contribution: site.contribution,
        receipts: site.receipts,
        minAmount: site.minAmount,
        connected: connection !== null,
        hostedUrl: hostedPageUrl(page.handle),
        currencies: [...SUPPORTED_CURRENCIES],
        countries: [...SUPPORTED_COUNTRIES],
      },
    };
  })
  .put(
    "/current",
    async ({ request, set, body }) => {
      const userId = (await sessionUser(request))?.id;
      if (!userId) {
        set.status = 401;
        return { error: "unauthorized" };
      }
      if (!isSupportedCurrency(body.currency)) {
        set.status = 400;
        return { error: "unsupported_currency" };
      }
      if (body.country !== null && !isSupportedCountry(body.country)) {
        set.status = 400;
        return { error: "unsupported_country" };
      }
      if (body.entityType !== null && !isEntityType(body.entityType)) {
        set.status = 400;
        return { error: "invalid_entity_type" };
      }
      if (body.siteUrls.length > MAX_SITE_URLS) {
        set.status = 400;
        return { error: "too_many_site_urls" };
      }
      const normalized = normalizeSiteUrls(body.siteUrls);
      if (!normalized.ok) {
        set.status = 400;
        return { error: "invalid_site_url", index: normalized.invalidIndex };
      }
      const { siteUrls } = normalized;

      const site = await getSiteByUserId(userId);
      if (!site) {
        set.status = 400;
        return { error: "no_site" };
      }

      // Stripe freezes an account's country and entity type at creation, so
      // once connected these are read-only however the request arrives.
      const connection = await getConnectionByUserId(userId);
      const country = connection
        ? site.country
        : ((body.country?.toUpperCase() ?? null) as Country | null);
      const entityType = connection ? site.entityType : (body.entityType as EntityType | null);

      await updateSite(userId, { currency: body.currency, siteUrls, country, entityType });

      // Only the new sites: this runs on every autosave, and the status sync
      // re-registers the whole list anyway.
      const config = stripeConfigFromEnv();
      if (connection && config) {
        const added = siteUrls.filter((siteUrl) => !site.siteUrls.includes(siteUrl));
        if (added.length > 0) await registerWalletDomains(config, connection.accountId, added);
        const mainSite = siteUrls[0] ?? null;
        if (mainSite !== (site.siteUrls[0] ?? null)) {
          const page = await getHostedPageBySiteId(site.id);
          const businessUrl = businessUrlFor(mainSite, page?.handle ?? null);
          if (businessUrl) await updateBusinessUrl(config, connection.accountId, businessUrl);
        }
      }

      return {
        site: {
          publicKey: site.publicKey,
          currency: body.currency,
          siteUrls,
          country,
          entityType,
          minAmount:
            body.currency === site.currency ? site.minAmount : amountBounds(body.currency).min,
          connected: connection !== null,
        },
      };
    },
    {
      body: t.Object({
        currency: t.String({ minLength: 3, maxLength: 3 }),
        siteUrls: t.Array(t.String({ maxLength: 2048 })),
        country: t.Nullable(t.String({ maxLength: 2 })),
        entityType: t.Nullable(t.String({ maxLength: 16 })),
      }),
    },
  )
  .put(
    "/contribution",
    async ({ request, set, body }) => {
      const userId = (await sessionUser(request))?.id;
      if (!userId) {
        set.status = 401;
        return { error: "unauthorized" };
      }
      const site = await getSiteByUserId(userId);
      if (!site) {
        set.status = 400;
        return { error: "no_site" };
      }
      await updateContribution(userId, body.contribution);

      // Running monthly donations take the new percentage from their next
      // charge. A failure leaves them on the old one until the next save, which
      // is not worth failing the save over.
      const config = stripeConfigFromEnv();
      const connection = await getConnectionByUserId(userId);
      if (config && connection) {
        await updateSubscriptionContributions(
          config,
          connection.accountId,
          body.contribution,
        ).catch((err: unknown) => {
          console.error(
            `[sites/contribution] could not update subscriptions on ${connection.accountId}:`,
            err,
          );
        });
      }

      return { contribution: body.contribution };
    },
    {
      body: t.Object({ contribution: t.Integer({ minimum: 0, maximum: 100 }) }),
    },
  )
  .put(
    "/receipts",
    async ({ request, set, body }) => {
      const userId = (await sessionUser(request))?.id;
      if (!userId) {
        set.status = 401;
        return { error: "unauthorized" };
      }
      if (!(await getSiteByUserId(userId))) {
        set.status = 400;
        return { error: "no_site" };
      }
      await updateReceipts(userId, body.receipts);
      return { receipts: body.receipts };
    },
    { body: t.Object({ receipts: t.Boolean() }) },
  )
  .put(
    "/minimum",
    async ({ request, set, body }) => {
      const userId = (await sessionUser(request))?.id;
      if (!userId) {
        set.status = 401;
        return { error: "unauthorized" };
      }
      const site = await getSiteByUserId(userId);
      if (!site) {
        set.status = 400;
        return { error: "no_site" };
      }
      // The amount was typed for the currency the dashboard was showing.
      if (body.currency !== site.currency) {
        set.status = 409;
        return { error: "currency_changed" };
      }
      if (!isValidAmount(body.minAmount, site.currency)) {
        set.status = 400;
        return { error: "invalid_amount" };
      }
      if (!(await updateMinAmount(userId, body.minAmount, site.currency))) {
        set.status = 409;
        return { error: "currency_changed" };
      }
      return { minAmount: body.minAmount };
    },
    {
      body: t.Object({
        minAmount: t.Number(),
        currency: t.String({ minLength: 3, maxLength: 3 }),
      }),
    },
  );
