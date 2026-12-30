import { Elysia, t } from "elysia";
import { auth } from "../auth";
import { siteIdByApiKey } from "../keys/store";
import { apiPerIp, callerIp } from "../pay/limits";
import { earningsByDay, earningsSum, listDonations, type RecentDonation } from "../pay/store";
import { getSiteByUserId } from "../sites/store";
import { type Bucket, bucketEarnings } from "./series";

const PAGE_SIZE = 20;
const MAX_PAGE_SIZE = 100;
const PERIOD_DAYS = { "30d": 30, "90d": 90 } as const;
const DAY_MS = 24 * 60 * 60 * 1000;

/** Keeps every period around ten to thirty bars wide. */
const PERIOD_BUCKET: Record<Period, Bucket> = { "30d": "day", "90d": "week", all: "month" };

type Period = "30d" | "90d" | "all";

const periodSchema = t.Object({
  period: t.Union([t.Literal("30d"), t.Literal("90d"), t.Literal("all")]),
});

async function sessionUserId(request: Request): Promise<string | null> {
  const session = await auth.api.getSession({ headers: request.headers });
  return session?.user.id ?? null;
}

const ISO_TIME = /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2}))?$/;

/** `Date.parse` rolls 30 February over into March instead of refusing it. */
function isCalendarDate(date: string): boolean {
  const at = Date.parse(date);
  return !Number.isNaN(at) && new Date(at).toISOString().startsWith(date);
}

/** NaN for anything but an ISO 8601 date, or a time that names its offset. */
function parseTime(value: string): number {
  if (!ISO_TIME.test(value) || !isCalendarDate(value.slice(0, 10))) return Number.NaN;
  return Date.parse(value);
}

function bearerToken(request: Request): string | null {
  const match = /^Bearer\s+(\S+)$/i.exec(request.headers.get("authorization") ?? "");
  return match ? match[1] : null;
}

type PersonalField = "email" | "name" | "message";
type ListedDonation = Omit<RecentDonation, PersonalField> &
  Partial<Pick<RecentDonation, PersonalField>>;

function withoutPersonalData({
  email,
  name,
  message,
  ...donation
}: RecentDonation): ListedDonation {
  return donation;
}

/**
 * Credentialed routes for the dashboard home: they live outside `/api/pay`,
 * whose CORS policy answers any origin. Everything here requires a session,
 * and supporter details stay private to the site's owner. The recent list also
 * takes the site's API key, which reads it without the supporter's details.
 */
export const donationRoutes = new Elysia({ prefix: "/api/donations" })
  .get(
    "/earnings",
    async ({ request, set, query }) => {
      const userId = await sessionUserId(request);
      if (!userId) {
        set.status = 401;
        return { error: "unauthorized" };
      }
      const site = await getSiteByUserId(userId);
      if (!site) {
        set.status = 404;
        return { error: "no_site" };
      }
      const since = query.period === "all" ? 0 : Date.now() - PERIOD_DAYS[query.period] * DAY_MS;
      return { net: await earningsSum(site.id, since), currency: site.currency };
    },
    { query: periodSchema },
  )
  .get(
    "/earnings/series",
    async ({ request, set, query }) => {
      const userId = await sessionUserId(request);
      if (!userId) {
        set.status = 401;
        return { error: "unauthorized" };
      }
      const site = await getSiteByUserId(userId);
      if (!site) {
        set.status = 404;
        return { error: "no_site" };
      }

      const period = query.period;
      const bucket = PERIOD_BUCKET[period];
      const now = Date.now();
      const span = period === "all" ? now : PERIOD_DAYS[period] * DAY_MS;
      const since = now - span;

      const daily = await earningsByDay({ siteId: site.id, since });
      // All time has no fixed start: begin at the first donation, or at today
      // when there are none, so the axis never runs back to 1970.
      const from = period === "all" ? (daily[0]?.day ?? Math.floor(now / DAY_MS)) * DAY_MS : since;

      // The window before this one, for the change shown against the total.
      // All time has nothing before it.
      const earlier =
        period === "all"
          ? []
          : await earningsByDay({ siteId: site.id, since: since - span, until: since });
      const previous = earlier.reduce((total, entry) => total + entry.net, 0);

      return {
        currency: site.currency,
        bucket,
        points: bucketEarnings({ daily, bucket, from, to: now }),
        previous: period === "all" ? null : previous,
      };
    },
    { query: periodSchema },
  )
  .get(
    "/recent",
    async ({ request, set, query }) => {
      const viaKey = request.headers.has("authorization");
      let siteId: string | null = null;
      if (viaKey) {
        if (!apiPerIp.take(callerIp(request))) {
          set.status = 429;
          return { error: "rate_limited" };
        }
        const token = bearerToken(request);
        siteId = token === null ? null : await siteIdByApiKey(token);
        if (siteId === null) {
          set.status = 401;
          return { error: "unauthorized" };
        }
      } else {
        const userId = await sessionUserId(request);
        if (!userId) {
          set.status = 401;
          return { error: "unauthorized" };
        }
        siteId = (await getSiteByUserId(userId))?.id ?? null;
        if (siteId === null) {
          set.status = 404;
          return { error: "no_site" };
        }
      }

      const since = query.since === undefined ? undefined : parseTime(query.since);
      const until = query.until === undefined ? undefined : parseTime(query.until);
      if (Number.isNaN(since) || Number.isNaN(until)) {
        set.status = 400;
        return { error: "invalid_time" };
      }

      // One row past the page size answers hasMore without a count query.
      const limit = query.limit ?? PAGE_SIZE;
      const rows = await listDonations({
        siteId,
        limit: limit + 1,
        offset: query.offset ?? 0,
        since,
        until,
      });
      const page = rows.slice(0, limit);
      const donations: ListedDonation[] = viaKey ? page.map(withoutPersonalData) : page;
      return { donations, hasMore: rows.length > limit };
    },
    {
      query: t.Object({
        offset: t.Optional(t.Integer({ minimum: 0 })),
        limit: t.Optional(t.Integer({ minimum: 1, maximum: MAX_PAGE_SIZE })),
        since: t.Optional(t.String()),
        until: t.Optional(t.String()),
      }),
    },
  );
