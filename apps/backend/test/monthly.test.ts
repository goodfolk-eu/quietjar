import { randomUUID } from "node:crypto";
import { beforeEach, describe, expect, test } from "bun:test";
import {
  calledWith,
  json,
  resetEmail,
  resetStripe,
  sentEmails,
  stripeCalls,
  stripeState,
  users,
} from "./harness";

// The harness sets the database URL and registers mock.module replacements
// before any src module loads; static imports would hoist past that setup.
const { app } = await import("../src/index");
const { ensureSchema } = await import("../src/schema");
const { libsqlClient } = await import("../src/db");
const { createSite, updateSite } = await import("../src/sites/store");
const { createGoal, archiveGoal } = await import("../src/goals/store");
const { payRoutes } = await import("../src/pay/routes");
const { stripeRoutes } = await import("../src/stripe/routes");
const { getDonationBySessionId } = await import("../src/pay/store");
const { getSubscription } = await import("../src/pay/subscriptions");
const { createConnection, saveOnboarding } = await import("../src/stripe/store");
const { sendPendingReceipts } = await import("../src/notify/receipt");
const { sendPendingDonationEmails } = await import("../src/notify/donation");

await ensureSchema();

let siteId = "";
let publicKey = "";

beforeEach(async () => {
  for (const table of ["donation_details", "donations", "subscriptions", "goals"]) {
    await libsqlClient.execute(`DELETE FROM ${table}`);
  }
  await libsqlClient.execute("DELETE FROM stripe_connections");
  await libsqlClient.execute("DELETE FROM sites");
  resetStripe();
  resetEmail();
  users.user_1 = { id: "user_1", email: "creator@example.com" };
  const site = await createSite({ userId: "user_1", currency: "eur" });
  siteId = site.id;
  publicKey = site.publicKey;
  await updateSite("user_1", {
    currency: "eur",
    siteUrls: ["https://example.com"],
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

async function postWebhook(event: Record<string, unknown>) {
  stripeState.webhookEvent = event;
  return json(
    await stripeRoutes.handle(
      new Request("http://localhost/api/stripe/webhook", {
        method: "POST",
        headers: { "stripe-signature": "t=1,v1=sig" },
        body: "payload",
      }),
    ),
  );
}

function signupEvent(input: { goal?: string; ref?: string } = {}) {
  const metadata = {
    quietjar_site: publicKey,
    ...(input.goal ? { quietjar_goal: input.goal } : {}),
    ...(input.ref ? { quietjar_ref: input.ref } : {}),
  };
  return {
    type: "checkout.session.completed",
    account: "acct_test",
    data: {
      object: {
        id: `cs_${randomUUID()}`,
        mode: "subscription",
        payment_status: "paid",
        amount_total: 500,
        currency: "eur",
        payment_intent: null,
        invoice: "in_first",
        subscription: "sub_1",
        customer: "cus_1",
        metadata,
        customer_details: { email: "supporter@example.com" },
      },
    },
  };
}

function invoiceEvent(
  input: { id?: string; billingReason?: string; goal?: string; ref?: string } = {},
) {
  return {
    type: "invoice.paid",
    account: "acct_test",
    data: {
      object: {
        id: input.id ?? `in_${randomUUID()}`,
        billing_reason: input.billingReason ?? "subscription_cycle",
        amount_paid: 500,
        currency: "eur",
        customer: "cus_1",
        customer_email: "supporter@example.com",
        parent: {
          type: "subscription_details",
          subscription_details: {
            subscription: "sub_1",
            metadata: {
              quietjar_site: publicKey,
              ...(input.goal ? { quietjar_goal: input.goal } : {}),
              ...(input.ref ? { quietjar_ref: input.ref } : {}),
            },
          },
        },
      },
    },
  };
}

async function allDonations() {
  const result = await libsqlClient.execute(
    "SELECT session_id, amount, monthly, goal_id, notified_at FROM donations ORDER BY created_at",
  );
  return result.rows as unknown as Array<{
    session_id: string;
    amount: number;
    monthly: number;
    goal_id: string | null;
    notified_at: number | null;
  }>;
}

describe("POST /api/pay/session", () => {
  async function createSession(body: Record<string, unknown>) {
    return json(
      await payRoutes.handle(
        new Request("http://localhost/api/pay/session", {
          method: "POST",
          headers: {
            "content-type": "application/json",
            origin: "https://example.com",
            "x-forwarded-for": randomUUID(),
          },
          body: JSON.stringify({
            site: publicKey,
            amount: 5,
            returnUrl: "https://example.com/",
            ...body,
          }),
        }),
      ),
    );
  }

  test("asks Stripe for a monthly session only when the supporter ticked the box", async () => {
    await createSession({});
    expect((calledWith("createDonationSession") as { monthly: boolean }).monthly).toBe(false);

    resetStripe();
    await createSession({ monthly: true });
    expect((calledWith("createDonationSession") as { monthly: boolean }).monthly).toBe(true);
  });
});

describe("monthly donations through the webhook", () => {
  test("records the first payment once, from the session, against the goal", async () => {
    const goal = await createGoal({ siteId, name: "Hosting", target: 100, window: "monthly" });
    const signup = signupEvent({ goal: goal.id });

    await postWebhook(signup);
    await postWebhook(signup);
    await postWebhook(invoiceEvent({ id: "in_first", billingReason: "subscription_create" }));

    const rows = await allDonations();
    expect(rows).toHaveLength(1);
    expect(rows[0].monthly).toBe(1);
    expect(rows[0].goal_id).toBe(goal.id);
    expect(calledWith("invoicePaymentIntent")).toEqual({
      accountId: "acct_test",
      invoiceId: "in_first",
    });
    const donation = await getDonationBySessionId(signup.data.object.id);
    expect(donation?.paymentIntentId).toBe("pi_invoice");
    expect((await getSubscription("sub_1"))?.goalId).toBe(goal.id);
  });

  test("records each later payment once, toward the goal the supporter signed up under", async () => {
    const goal = await createGoal({ siteId, name: "Hosting", target: 100, window: "monthly" });
    await postWebhook(signupEvent({ goal: goal.id }));

    const renewal = invoiceEvent();
    await postWebhook(renewal);
    await postWebhook(renewal);

    const rows = await allDonations();
    expect(rows).toHaveLength(2);
    expect(rows[1].session_id).toBe(renewal.data.object.id);
    expect(rows[1].monthly).toBe(1);
    expect(rows[1].goal_id).toBe(goal.id);
  });

  test("keeps the creator's reference on the first payment and on every renewal", async () => {
    const signup = signupEvent({ ref: "abc123" });
    const renewal = invoiceEvent({ ref: "abc123" });
    await postWebhook(signup);
    await postWebhook(renewal);

    for (const id of [signup.data.object.id, renewal.data.object.id]) {
      expect((await getDonationBySessionId(id))?.ref).toBe("abc123");
    }
  });

  test("counts a later payment toward no goal once that goal is archived", async () => {
    const goal = await createGoal({ siteId, name: "Hosting", target: 100, window: "monthly" });
    await postWebhook(signupEvent({ goal: goal.id }));
    await archiveGoal(goal.id);

    await postWebhook(invoiceEvent());

    const rows = await allDonations();
    expect(rows[1].goal_id).toBeNull();
  });

  test("still records a later payment whose signup never arrived, and can cancel it", async () => {
    await postWebhook(invoiceEvent());

    const rows = await allDonations();
    expect(rows).toHaveLength(1);
    expect((await getSubscription("sub_1"))?.customerId).toBe("cus_1");
  });

  test("announces the signup to the creator as monthly, and no later payment", async () => {
    await postWebhook(signupEvent());
    await postWebhook(invoiceEvent());

    await sendPendingDonationEmails(Date.now() + 60 * 60 * 1000);

    const toCreator = sentEmails.filter((email) => email.to === "creator@example.com");
    expect(toCreator).toHaveLength(1);
    expect(toCreator[0].subject).toBe("Someone became a monthly supporter");
    expect(toCreator[0].html).toContain("every month");
  });
});

describe("supporter receipts", () => {
  test("sends one receipt per monthly payment, each with the manage link", async () => {
    await postWebhook(signupEvent());
    await postWebhook(invoiceEvent());

    await sendPendingReceipts();
    await sendPendingReceipts();

    const receipts = sentEmails.filter((email) => email.to === "supporter@example.com");
    expect(receipts).toHaveLength(2);
    const token = (await getSubscription("sub_1"))?.manageToken ?? "";
    expect(token).not.toBe("");
    expect(receipts[0].subject).toBe("Your monthly donation to example.com");
    expect(receipts[0].html).toContain(`/api/pay/manage?token=${token}`);
  });

  test("sends no receipt for a one-off donation", async () => {
    await postWebhook({
      type: "checkout.session.completed",
      account: "acct_test",
      data: {
        object: {
          id: `cs_${randomUUID()}`,
          mode: "payment",
          payment_status: "paid",
          amount_total: 500,
          currency: "eur",
          payment_intent: "pi_1",
          metadata: { quietjar_site: publicKey },
          customer_details: { email: "supporter@example.com" },
        },
      },
    });

    await sendPendingReceipts();

    expect(sentEmails).toHaveLength(0);
  });
});

describe("GET /api/pay/manage", () => {
  async function manage(token: string) {
    return payRoutes.handle(
      new Request(`http://localhost/api/pay/manage?token=${token}`, {
        headers: { "x-forwarded-for": randomUUID() },
      }),
    );
  }

  test("opens the customer portal for the subscription behind the token", async () => {
    await postWebhook(signupEvent());
    const token = (await getSubscription("sub_1"))?.manageToken ?? "";

    const first = await manage(token);
    await manage(token);

    expect(first.status).toBe(303);
    expect(first.headers.get("location")).toBe(stripeState.portalUrl);
    expect(calledWith("createPortalSession")).toEqual({
      accountId: "acct_test",
      customerId: "cus_1",
      configuration: "bpc_acct_test",
    });
    expect(stripeCalls.filter((call) => call.name === "createPortalConfiguration")).toHaveLength(
      1,
    );
    const configurations = (
      await libsqlClient.execute("SELECT portal_configuration FROM stripe_connections")
    ).rows;
    expect(configurations[0]?.portal_configuration).toBe("bpc_acct_test");
  });

  test("refuses a token it does not know", async () => {
    const response = await manage("not-a-token");
    expect(response.status).toBe(404);
    expect(calledWith("createPortalSession")).toBeUndefined();
  });
});

describe("caching on the payment routes", () => {
  // The CDN ignores the query string, so a stored answer for one session or
  // token would be served for every other. These go through the whole app,
  // because that is where the header is set.
  function send(path: string, init: RequestInit = {}) {
    return app.handle(
      new Request(`http://localhost${path}`, {
        ...init,
        headers: {
          "content-type": "application/json",
          origin: "https://example.com",
          "x-forwarded-for": randomUUID(),
        },
      }),
    );
  }

  function expectPublicAndUncached(response: Response) {
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(response.headers.get("access-control-allow-origin")).toBe("*");
    expect(response.headers.get("access-control-allow-credentials")).toBeNull();
  }

  for (const [paymentStatus, status] of [
    ["unpaid", "pending"],
    ["paid", "paid"],
  ]) {
    test(`a ${status} status is never stored`, async () => {
      stripeState.donationSession = { payment_status: paymentStatus, amount_total: 500 };
      const response = await send(`/api/pay/status?session=cs_1&site=${publicKey}`);

      expect(((await response.json()) as { status: string }).status).toBe(status);
      expectPublicAndUncached(response);
    });
  }

  test("a new session with its client secret is never stored", async () => {
    const response = await send("/api/pay/session", {
      method: "POST",
      body: JSON.stringify({ site: publicKey, amount: 5, returnUrl: "https://example.com/" }),
    });

    expect(response.status).toBe(200);
    expectPublicAndUncached(response);
  });

  test("the redirect into a supporter's portal is never stored", async () => {
    await postWebhook(signupEvent());
    const token = (await getSubscription("sub_1"))?.manageToken ?? "";
    const response = await send(`/api/pay/manage?token=${token}`);

    expect(response.status).toBe(303);
    expect(response.headers.get("location")).toBe(stripeState.portalUrl);
    expect(response.headers.get("cache-control")).toBe("no-store");
  });
});
