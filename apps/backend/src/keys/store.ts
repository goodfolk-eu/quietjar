import { createHash, randomBytes } from "node:crypto";
import { libsqlClient } from "../db";

export interface ApiKey {
  /** The last characters of the key, so a creator can tell which one is in use. */
  hint: string;
  createdAt: number;
}

const HINT_LENGTH = 4;

/** The key is random and long, so a plain digest is enough to store it safely. */
function hashKey(key: string): string {
  return createHash("sha256").update(key).digest("hex");
}

export async function getApiKey(siteId: string): Promise<ApiKey | null> {
  const result = await libsqlClient.execute({
    sql: "SELECT hint, created_at FROM api_keys WHERE site_id = ?",
    args: [siteId],
  });
  const row = result.rows[0] as unknown as { hint: string; created_at: number } | undefined;
  return row ? { hint: row.hint, createdAt: row.created_at } : null;
}

/** Replaces any earlier key. The returned secret is not stored and cannot be read back. */
export async function rotateApiKey(siteId: string): Promise<ApiKey & { secret: string }> {
  const secret = `qjs_${randomBytes(32).toString("hex")}`;
  const hint = secret.slice(-HINT_LENGTH);
  const createdAt = Date.now();
  await libsqlClient.execute({
    sql: `INSERT INTO api_keys (site_id, key_hash, hint, created_at)
          VALUES (?, ?, ?, ?)
          ON CONFLICT (site_id) DO UPDATE
            SET key_hash = excluded.key_hash,
                hint = excluded.hint,
                created_at = excluded.created_at`,
    args: [siteId, hashKey(secret), hint, createdAt],
  });
  return { secret, hint, createdAt };
}

export async function revokeApiKey(siteId: string): Promise<void> {
  await libsqlClient.execute({
    sql: "DELETE FROM api_keys WHERE site_id = ?",
    args: [siteId],
  });
}

export async function siteIdByApiKey(key: string): Promise<string | null> {
  const result = await libsqlClient.execute({
    sql: "SELECT site_id FROM api_keys WHERE key_hash = ?",
    args: [hashKey(key)],
  });
  const row = result.rows[0] as unknown as { site_id: string } | undefined;
  return row?.site_id ?? null;
}
