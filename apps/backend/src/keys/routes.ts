import { Elysia } from "elysia";
import { auth } from "../auth";
import { getSiteByUserId } from "../sites/store";
import { getApiKey, revokeApiKey, rotateApiKey } from "./store";

async function sessionUserId(request: Request): Promise<string | null> {
  const session = await auth.api.getSession({ headers: request.headers });
  return session?.user.id ?? null;
}

/** Managing the key takes a dashboard session: a key cannot replace or revoke itself. */
export const keyRoutes = new Elysia({ prefix: "/api/keys" })
  .get("/current", async ({ request, set }) => {
    const userId = await sessionUserId(request);
    if (!userId) {
      set.status = 401;
      return { error: "unauthorized" };
    }
    const site = await getSiteByUserId(userId);
    return { key: site ? await getApiKey(site.id) : null };
  })
  .post("/current", async ({ request, set }) => {
    const userId = await sessionUserId(request);
    if (!userId) {
      set.status = 401;
      return { error: "unauthorized" };
    }
    const site = await getSiteByUserId(userId);
    if (!site) {
      set.status = 404;
      return { error: "no_site" };
    }
    const { secret, ...key } = await rotateApiKey(site.id);
    return { key, secret };
  })
  .delete("/current", async ({ request, set }) => {
    const userId = await sessionUserId(request);
    if (!userId) {
      set.status = 401;
      return { error: "unauthorized" };
    }
    const site = await getSiteByUserId(userId);
    if (site) await revokeApiKey(site.id);
    return { key: null };
  });
