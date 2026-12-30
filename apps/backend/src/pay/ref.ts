const DONATION_REF = /^[A-Za-z0-9._-]{1,128}$/;

/**
 * The creator's own reference for a supporter, or null when it is unusable.
 * The narrow alphabet fits ids and hashes and keeps email addresses out.
 */
export function donationRef(value: unknown): string | null {
  return typeof value === "string" && DONATION_REF.test(value) ? value : null;
}
