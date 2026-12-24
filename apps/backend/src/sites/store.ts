import { randomBytes, randomUUID } from "node:crypto";
import { libsqlClient } from "../db";
import { amountBounds, type Country, type Currency, toMinorUnits } from "./currency";

export type EntityType = "individual" | "company";

export interface Site {
  id: string;
  userId: string;
  publicKey: string;
  currency: Currency;
  /** Origins the widget may take payments from. The first is the creator's main site. */
  siteUrls: string[];
  /** Null until the creator picks one; frozen on the Stripe account after that. */
  country: Country | null;
  entityType: EntityType | null;
  /** Whole percentage of each donation the creator contributes to QuietJar. */
  contribution: number;
  /** Whether supporters of a one-off donation get Stripe's receipt by email. */
  receipts: boolean;
  /** Smallest donation accepted, in major units; the currency's floor until the creator raises it. */
  minAmount: number;
}

export const DEFAULT_CONTRIBUTION = 2;

interface Row {
  id: string;
  user_id: string;
  public_key: string;
  currency: string;
  site_urls: string | null;
  country: string | null;
  entity_type: string | null;
  contribution: number;
  receipts: number;
  /** Minor units. Null follows the currency's floor. */
  min_amount: number | null;
}

function toSite(row: Row): Site {
  return {
    id: row.id,
    userId: row.user_id,
    publicKey: row.public_key,
    currency: row.currency as Currency,
    siteUrls: row.site_urls ? (JSON.parse(row.site_urls) as string[]) : [],
    country: (row.country as Country | null) ?? null,
    entityType: (row.entity_type as EntityType | null) ?? null,
    contribution: row.contribution,
    receipts: row.receipts === 1,
    minAmount: row.min_amount === null ? amountBounds(row.currency).min : row.min_amount / 100,
  };
}

/**
 * The key is pasted into public HTML, so it carries no meaning: it only has to
 * be unguessable and recognisable in a support conversation.
 */
function newPublicKey(): string {
  return `qj_${randomBytes(12).toString("hex")}`;
}

export async function getSiteByUserId(userId: string): Promise<Site | null> {
  const result = await libsqlClient.execute({
    sql: "SELECT * FROM sites WHERE user_id = ?",
    args: [userId],
  });
  return result.rows.length > 0 ? toSite(result.rows[0] as unknown as Row) : null;
}

export async function getSiteById(id: string): Promise<Site | null> {
  const result = await libsqlClient.execute({
    sql: "SELECT * FROM sites WHERE id = ?",
    args: [id],
  });
  return result.rows.length > 0 ? toSite(result.rows[0] as unknown as Row) : null;
}

export async function getSiteByPublicKey(publicKey: string): Promise<Site | null> {
  const result = await libsqlClient.execute({
    sql: "SELECT * FROM sites WHERE public_key = ?",
    args: [publicKey],
  });
  return result.rows.length > 0 ? toSite(result.rows[0] as unknown as Row) : null;
}

export async function createSite(input: { userId: string; currency: Currency }): Promise<Site> {
  const now = Date.now();
  const site: Site = {
    id: randomUUID(),
    userId: input.userId,
    publicKey: newPublicKey(),
    currency: input.currency,
    siteUrls: [],
    country: null,
    entityType: null,
    contribution: DEFAULT_CONTRIBUTION,
    receipts: true,
    minAmount: amountBounds(input.currency).min,
  };
  await libsqlClient.execute({
    sql: `INSERT INTO sites
            (id, user_id, public_key, currency, site_url, country, entity_type, contribution,
             created_at, updated_at)
          VALUES (?, ?, ?, ?, NULL, NULL, NULL, ?, ?, ?)`,
    args: [site.id, site.userId, site.publicKey, site.currency, site.contribution, now, now],
  });
  return site;
}

export interface SiteUpdate {
  currency: Currency;
  siteUrls: string[];
  country: Country | null;
  entityType: EntityType | null;
}

/** A new currency drops the custom minimum: the same number means something else in it. */
export async function updateSite(userId: string, input: SiteUpdate): Promise<void> {
  await libsqlClient.execute({
    sql: `UPDATE sites
            SET min_amount = CASE WHEN currency = ? THEN min_amount ELSE NULL END,
                currency = ?, site_urls = ?, country = ?, entity_type = ?, updated_at = ?
          WHERE user_id = ?`,
    args: [
      input.currency,
      input.currency,
      JSON.stringify(input.siteUrls),
      input.country,
      input.entityType,
      Date.now(),
      userId,
    ],
  });
}

export async function updateContribution(userId: string, contribution: number): Promise<void> {
  await libsqlClient.execute({
    sql: "UPDATE sites SET contribution = ?, updated_at = ? WHERE user_id = ?",
    args: [contribution, Date.now(), userId],
  });
}

export async function updateReceipts(userId: string, receipts: boolean): Promise<void> {
  await libsqlClient.execute({
    sql: "UPDATE sites SET receipts = ?, updated_at = ? WHERE user_id = ?",
    args: [receipts ? 1 : 0, Date.now(), userId],
  });
}

/** False when the currency changed since the amount was checked against its bounds. */
export async function updateMinAmount(
  userId: string,
  minAmount: number,
  currency: Currency,
): Promise<boolean> {
  const result = await libsqlClient.execute({
    sql: "UPDATE sites SET min_amount = ?, updated_at = ? WHERE user_id = ? AND currency = ?",
    args: [toMinorUnits(minAmount), Date.now(), userId, currency],
  });
  return result.rowsAffected > 0;
}
