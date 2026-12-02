import { randomBytes } from "node:crypto";
import { libsqlClient } from "../db";

/** A monthly donation, as far as QuietJar needs to know it. */
export interface Subscription {
  id: string;
  siteId: string;
  accountId: string;
  customerId: string;
  /** The goal the widget named when the supporter signed up. */
  goalId: string | null;
  /** Bearer secret in the supporter's "manage your donation" link. */
  manageToken: string;
}

interface Row {
  id: string;
  site_id: string;
  account_id: string;
  customer_id: string;
  goal_id: string | null;
  manage_token: string;
}

function toSubscription(row: Row): Subscription {
  return {
    id: row.id,
    siteId: row.site_id,
    accountId: row.account_id,
    customerId: row.customer_id,
    goalId: row.goal_id,
    manageToken: row.manage_token,
  };
}

/** A redelivered checkout event keeps the first row, and with it the first token. */
export async function saveSubscription(input: Omit<Subscription, "manageToken">): Promise<void> {
  await libsqlClient.execute({
    sql: `INSERT INTO subscriptions
            (id, site_id, account_id, customer_id, goal_id, manage_token, created_at)
          VALUES (?, ?, ?, ?, ?, ?, ?)
          ON CONFLICT (id) DO NOTHING`,
    args: [
      input.id,
      input.siteId,
      input.accountId,
      input.customerId,
      input.goalId,
      randomBytes(24).toString("base64url"),
      Date.now(),
    ],
  });
}

export async function getSubscription(id: string): Promise<Subscription | null> {
  const result = await libsqlClient.execute({
    sql: "SELECT * FROM subscriptions WHERE id = ?",
    args: [id],
  });
  return result.rows.length > 0 ? toSubscription(result.rows[0] as unknown as Row) : null;
}

export async function getSubscriptionByToken(token: string): Promise<Subscription | null> {
  const result = await libsqlClient.execute({
    sql: "SELECT * FROM subscriptions WHERE manage_token = ?",
    args: [token],
  });
  return result.rows.length > 0 ? toSubscription(result.rows[0] as unknown as Row) : null;
}
