import { randomUUID } from "node:crypto";
import { beforeEach, describe, expect, test } from "bun:test";
import { calledWith, json, resetStripe } from "./harness";

// The harness sets the database URL and registers mock.module replacements
// before any src module loads; static imports would hoist past that setup.
const { ensureSchema } = await import("../src/schema");
const { libsqlClient } = await import("../src/db");
const { createSite, updateContribution, updateMinAmount, updateSite } = await import("../src/sites/store");
const { payRoutes } = await import("../src/pay/routes");
const { createConnection, saveOnboarding } = await import("../src/stripe/store");

await ensureSchema();

let publicKey = "";

beforeEach(async () => {
  await libsqlClient.execute("DELETE FROM sites");
  await libsqlClient.execute("DELETE FROM stripe_connections");
  resetStripe();
  publicKey = (await createSite({ userId: "user_1", currency: "eur" })).publicKey;
  await updateSite("user_1", {
    currency: "eur",
    siteUrls: ["https://example.com", "https://project-b.dev"],
    country: "NL",
    entityType: "individual",
  });
  await createConnection({ userId: "user_1", accountId: "acct_test" });
  await saveOnboarding("acct_test", {
    identity: "done",
    localMethods: "done",
    payouts: "done",
    issues: {},
  });
});

async function createSession(origin: string, overrides: Record<string, unknown> = {}) {
  return json(
    await payRoutes.handle(
      new Request("http://localhost/api/pay/session", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          origin,
          // A fresh caller per request, so the per-IP limit never trips across tests.
          "x-forwarded-for": randomUUID(),
        },
        body: JSON.stringify({
          site: publicKey,
          amount: 10,
          returnUrl: `${origin}/thanks`,
          ...overrides,
        }),
      }),
    ),
  );
}

function productName(): unknown {
  return (calledWith("createDonationSession") as { productName?: string } | undefined)
    ?.productName;
}

describe("POST /api/pay/session with several sites", () => {
  test("takes a payment from any listed site and names that site", async () => {
    const { status } = await createSession("https://www.project-b.dev");
    expect(status).toBe(200);
    expect(productName()).toBe("Support for project-b.dev");
  });

  test("refuses a site that is not listed", async () => {
    const { status, body } = await createSession("https://project-c.dev");
    expect(status).toBe(403);
    expect(body.error).toBe("origin_not_allowed");
    expect(calledWith("createDonationSession")).toBeUndefined();
  });

  test("names the main site when the payment comes from the dashboard preview", async () => {
    const { status } = await createSession(process.env.PUBLIC_FRONTEND_URL ?? "");
    expect(status).toBe(200);
    expect(productName()).toBe("Support for example.com");
  });
});

describe("POST /api/pay/session contribution", () => {
  function contribution(): unknown {
    return (calledWith("createDonationSession") as { contribution?: number } | undefined)
      ?.contribution;
  }

  test("charges the 2% a new account starts with", async () => {
    await createSession("https://example.com");
    expect(contribution()).toBe(2);
  });

  test("charges the contribution the creator saved", async () => {
    await updateContribution("user_1", 0);
    await createSession("https://example.com");
    expect(contribution()).toBe(0);
  });
});

describe("POST /api/pay/session reference", () => {
  function ref(): unknown {
    return (calledWith("createDonationSession") as { ref?: string | null } | undefined)?.ref;
  }

  test("passes a usable reference on to Stripe", async () => {
    await createSession("https://example.com", { ref: "user_12.a-B" });
    expect(ref()).toBe("user_12.a-B");
  });

  test("drops an unusable reference and still takes the payment", async () => {
    const unusable = [undefined, null, "", 12, {}, "ann@example.com", "a b", "x".repeat(129)];
    for (const value of unusable) {
      resetStripe();
      const { status } = await createSession("https://example.com", { ref: value });
      expect(status).toBe(200);
      expect(ref()).toBeNull();
    }
  });
});

describe("POST /api/pay/session minimum", () => {
  test("refuses one-off and monthly donations below the minimum, and says what it is", async () => {
    await updateMinAmount("user_1", 5, "eur");
    for (const monthly of [false, true]) {
      const { status, body } = await createSession("https://example.com", {
        amount: 4.99,
        monthly,
      });
      expect(status).toBe(400);
      expect(body).toEqual({ error: "below_minimum", minimum: 5, currency: "eur" });
    }
    expect(calledWith("createDonationSession")).toBeUndefined();
  });

  test("takes a donation of exactly the minimum", async () => {
    await updateMinAmount("user_1", 5, "eur");
    expect((await createSession("https://example.com", { amount: 5 })).status).toBe(200);
  });

  test("holds an account without its own minimum to the floor", async () => {
    const { body } = await createSession("https://example.com", { amount: 0.5 });
    expect(body).toEqual({ error: "below_minimum", minimum: 1, currency: "eur" });
  });
});
