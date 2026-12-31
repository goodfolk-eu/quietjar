import { authClient } from "./api";

export type AddPasskeyResult = "added" | "alreadyAdded" | "signInAgain" | "failed";

export function supportsPasskeys(): boolean {
  return typeof window.PublicKeyCredential === "function";
}

/** The backend only accepts a new passkey within a day of signing in, hence `signInAgain`. */
export async function addPasskey(): Promise<AddPasskeyResult> {
  const { error } = await authClient.passkey.addPasskey();
  if (!error) return "added";
  const code = "code" in error ? error.code : undefined;
  if (code === "ERROR_AUTHENTICATOR_PREVIOUSLY_REGISTERED") return "alreadyAdded";
  if (code === "SESSION_NOT_FRESH") return "signInAgain";
  return "failed";
}

/** The backend allows one lookup a minute, so a retry in the same page reuses the answer. */
const lookups = new Map<string, boolean>();

/** False when the lookup fails or is refused, so that sign-in falls back to a code by email. */
export async function hasPasskey(email: string): Promise<boolean> {
  if (!supportsPasskeys()) return false;
  const known = lookups.get(email);
  if (known !== undefined) return known;
  const { data } = await authClient.$fetch<{ hasPasskey: boolean }>("/passkey/lookup", {
    method: "POST",
    body: { email },
  });
  if (!data) return false;
  lookups.set(email, data.hasPasskey);
  return data.hasPasskey;
}
