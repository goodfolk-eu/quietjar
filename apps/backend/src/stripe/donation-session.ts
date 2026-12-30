import type Stripe from "stripe";
import { contributionAmount } from "../pay/contribution";
import { returnUrlWithMarker } from "../pay/origin";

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
  /** The creator's own reference for the supporter, when the page gave one. */
  ref: string | null;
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
export function donationSessionParams(
  input: DonationSessionInput,
): Stripe.Checkout.SessionCreateParams {
  const fee = contributionAmount(input.amount, input.contribution);
  const metadata = {
    quietjar_site: input.siteKey,
    ...(input.goalId === null ? {} : { quietjar_goal: input.goalId }),
    ...(input.ref === null ? {} : { quietjar_ref: input.ref }),
  };
  return {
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
  };
}
