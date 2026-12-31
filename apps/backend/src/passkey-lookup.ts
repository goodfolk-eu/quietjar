import type { BetterAuthPlugin } from "better-auth";
import { APIError, createAuthEndpoint } from "better-auth/api";
import { callerIp, RateLimiter } from "./pay/limits";

/**
 * One address a minute, so the lookup is no use for going through a list. Not
 * BetterAuth's own limiter: that puts all callers in one bucket when a proxy
 * appends to `x-forwarded-for`, and a single visitor would use it up.
 */
const lookupsPerIp = new RateLimiter(1, 60_000);

/**
 * Tells the sign-in form whether to ask for a passkey or send a code. The
 * answer reveals that an address has an account with a passkey, so it says
 * nothing more than that. The form sends a code when the lookup is refused.
 */
export const passkeyLookup = () =>
  ({
    id: "passkey-lookup",
    endpoints: {
      lookupPasskey: createAuthEndpoint("/passkey/lookup", { method: "POST" }, async (ctx) => {
        const { email } = (ctx.body ?? {}) as { email?: unknown };
        if (typeof email !== "string") return ctx.json({ hasPasskey: false });
        if (ctx.request && !lookupsPerIp.take(callerIp(ctx.request))) {
          throw new APIError("TOO_MANY_REQUESTS");
        }
        const found = await ctx.context.internalAdapter.findUserByEmail(email.trim().toLowerCase());
        if (!found) return ctx.json({ hasPasskey: false });
        const passkey = await ctx.context.adapter.findOne({
          model: "passkey",
          where: [{ field: "userId", value: found.user.id }],
        });
        return ctx.json({ hasPasskey: passkey !== null });
      }),
    },
  }) satisfies BetterAuthPlugin;
