import { describe, expect, test } from "bun:test";
import { type DonationSessionInput, donationSessionParams } from "../src/stripe/donation-session";

const input: DonationSessionInput = {
  accountId: "acct_test",
  amount: 500,
  currency: "eur",
  returnUrl: "https://example.com/",
  siteKey: "qj_site",
  goalId: "qg_goal",
  ref: "abc123",
  productName: "Support for example.com",
  monthly: false,
  contribution: 2,
};
const metadata = { quietjar_site: "qj_site", quietjar_goal: "qg_goal", quietjar_ref: "abc123" };

describe("donationSessionParams", () => {
  test("puts the reference on the session and the payment of a one-off donation", () => {
    const params = donationSessionParams(input);
    expect(params.metadata).toEqual(metadata);
    expect(params.payment_intent_data?.metadata).toEqual(metadata);
  });

  test("puts the reference on the subscription, where renewals read it", () => {
    const params = donationSessionParams({ ...input, monthly: true });
    expect(params.metadata).toEqual(metadata);
    expect(params.subscription_data?.metadata).toEqual(metadata);
  });

  test("leaves out a goal and a reference the page did not give", () => {
    const params = donationSessionParams({ ...input, goalId: null, ref: null });
    expect(params.metadata).toEqual({ quietjar_site: "qj_site" });
  });
});
