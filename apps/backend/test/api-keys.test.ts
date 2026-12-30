import { beforeEach, describe, expect, test } from "bun:test";
import { json, request, session } from "./harness";

// The harness sets the database URL and registers mock.module replacements
// before any src module loads; static imports would hoist past that setup.
const { ensureSchema } = await import("../src/schema");
const { libsqlClient } = await import("../src/db");
const { donationRoutes } = await import("../src/donations/routes");
const { keyRoutes } = await import("../src/keys/routes");
const { recordDonation, saveDonationDetails } = await import("../src/pay/store");
const { createSite } = await import("../src/sites/store");

await ensureSchema();

const CREATOR = { id: "user_1", email: "creator@example.com" };

let siteId = "";
let otherSiteId = "";
let caller = 0;

beforeEach(async () => {
  for (const table of ["donation_details", "donations", "api_keys", "sites"]) {
    await libsqlClient.execute(`DELETE FROM ${table}`);
  }
  session.user = CREATOR;
  siteId = (await createSite({ userId: "user_1", currency: "eur" })).id;
  otherSiteId = (await createSite({ userId: "user_2", currency: "eur" })).id;
  caller += 1;
});

async function seed(input: { sessionId: string; site?: string; ref?: string; at?: string }) {
  await recordDonation({
    siteId: input.site ?? siteId,
    accountId: "acct_test",
    sessionId: input.sessionId,
    paymentIntentId: null,
    amount: 500,
    currency: "eur",
    applicationFee: null,
    processingFee: null,
    email: "supporter@example.com",
    net: null,
    goalId: null,
    ref: input.ref ?? null,
  });
  if (input.at) {
    await libsqlClient.execute({
      sql: "UPDATE donations SET created_at = ? WHERE session_id = ?",
      args: [Date.parse(input.at), input.sessionId],
    });
  }
}

async function createKey(): Promise<string> {
  const { body } = await json(await keyRoutes.handle(request("POST", "/api/keys/current")));
  return body.secret as string;
}

/** Reads as a server would: with a key, and without a dashboard session. */
async function read(authorization: string, query = "") {
  const signedIn = session.user;
  session.user = null;
  const response = await donationRoutes.handle(
    new Request(`http://localhost/api/donations/recent${query}`, {
      headers: { authorization, "x-forwarded-for": `10.0.0.${caller}` },
    }),
  );
  session.user = signedIn;
  const { status, body } = await json(response);
  return { status, body, donations: body.donations as Array<Record<string, unknown>> };
}

describe("/api/keys/current", () => {
  test("refuses a signed-out caller, even one holding a key", async () => {
    const key = await createKey();
    session.user = null;
    for (const method of ["GET", "POST", "DELETE"]) {
      const response = await keyRoutes.handle(
        new Request("http://localhost/api/keys/current", {
          method,
          headers: { authorization: `Bearer ${key}` },
        }),
      );
      expect(response.status).toBe(401);
    }
    expect((await read(`Bearer ${key}`)).status).toBe(200);
  });

  test("hands out the secret once and keeps only its ending readable", async () => {
    const key = await createKey();
    const { body } = await json(await keyRoutes.handle(request("GET", "/api/keys/current")));
    expect(body.key).toEqual({ hint: key.slice(-4), createdAt: expect.any(Number) });

    const stored = await libsqlClient.execute("SELECT * FROM api_keys");
    expect(JSON.stringify(stored.rows)).not.toContain(key);
  });

  test("replacing the key stops the old one", async () => {
    const old = await createKey();
    const replacement = await createKey();
    expect((await read(`Bearer ${old}`)).status).toBe(401);
    expect((await read(`Bearer ${replacement}`)).status).toBe(200);
  });

  test("a revoked key stops working", async () => {
    const key = await createKey();
    await keyRoutes.handle(request("DELETE", "/api/keys/current"));
    expect((await read(`Bearer ${key}`)).status).toBe(401);
    const { body } = await json(await keyRoutes.handle(request("GET", "/api/keys/current")));
    expect(body.key).toBeNull();
  });
});

describe("GET /api/donations/recent with an API key", () => {
  test("lists only the key's own site, with the reference and no personal data", async () => {
    await seed({ sessionId: "cs_mine", ref: "abc123" });
    await seed({ sessionId: "cs_other", site: otherSiteId, ref: "other" });
    await saveDonationDetails({ sessionId: "cs_mine", name: "Ann", message: "Hi" });

    const { donations } = await read(`Bearer ${await createKey()}`);
    expect(donations).toHaveLength(1);
    expect(donations[0]).toMatchObject({ ref: "abc123", amount: 500, monthly: false });
    expect(donations[0].id).toEqual(expect.any(String));
    for (const field of ["email", "name", "message"]) expect(donations[0]).not.toHaveProperty(field);
  });

  test("a bad key is refused even next to a valid session", async () => {
    for (const authorization of ["Bearer qjs_wrong", "Basic abc", "Bearer"]) {
      const response = await donationRoutes.handle(
        new Request("http://localhost/api/donations/recent", { headers: { authorization } }),
      );
      expect(response.status).toBe(401);
    }
  });

  test("opens nothing but the recent list", async () => {
    const key = await createKey();
    session.user = null;
    for (const path of ["earnings?period=all", "earnings/series?period=all"]) {
      const response = await donationRoutes.handle(
        new Request(`http://localhost/api/donations/${path}`, {
          headers: { authorization: `Bearer ${key}` },
        }),
      );
      expect(response.status).toBe(401);
    }
  });

  test("accepts a time with an encoded offset", async () => {
    await seed({ sessionId: "cs_1", ref: "before", at: "2026-11-30T22:59:59Z" });
    await seed({ sessionId: "cs_2", ref: "after", at: "2026-11-30T23:00:00Z" });
    const { donations } = await read(
      `Bearer ${await createKey()}`,
      "?since=2026-12-01T00:00:00%2B01:00",
    );
    expect(donations.map((donation) => donation.ref)).toEqual(["after"]);
  });

  test("since is inclusive and until is not", async () => {
    await seed({ sessionId: "cs_1", ref: "before", at: "2026-11-30T23:59:59Z" });
    await seed({ sessionId: "cs_2", ref: "start", at: "2026-12-01T00:00:00Z" });
    await seed({ sessionId: "cs_3", ref: "end", at: "2026-12-02T00:00:00Z" });
    const key = await createKey();
    const { donations } = await read(`Bearer ${key}`, "?since=2026-12-01&until=2026-12-02T00:00:00Z");
    expect(donations.map((donation) => donation.ref)).toEqual(["start"]);
  });

  test("refuses times it cannot read unambiguously", async () => {
    const key = await createKey();
    for (const since of ["yesterday", "2026-13-01", "2026-02-30", "2026-02-30T10:00:00Z", "2026-12-01T00:00:00", "5"]) {
      const { status, body } = await read(`Bearer ${key}`, `?since=${since}`);
      expect(status).toBe(400);
      expect(body.error).toBe("invalid_time");
    }
  });

  test("pages by the requested limit", async () => {
    for (const id of ["a", "b", "c"]) await seed({ sessionId: `cs_${id}`, ref: id });
    const key = await createKey();
    const first = await read(`Bearer ${key}`, "?limit=2");
    const second = await read(`Bearer ${key}`, "?limit=2&offset=2");
    expect(first.body.hasMore).toBe(true);
    expect(second.body.hasMore).toBe(false);
    const refs = [...first.donations, ...second.donations].map((donation) => donation.ref);
    expect(refs.sort()).toEqual(["a", "b", "c"]);
    expect((await read(`Bearer ${key}`, "?limit=101")).status).toBe(422);
  });

  test("rate limits a burst from one address", async () => {
    const key = await createKey();
    let last = 200;
    for (let i = 0; i < 65 && last !== 429; i += 1) last = (await read(`Bearer ${key}`)).status;
    expect(last).toBe(429);
  });
});
