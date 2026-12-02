import { getHostedPageBySiteId } from "../hosted/store";
import type { Site } from "../sites/store";
import { listedSiteFor } from "./origin";

/**
 * The host of the site the supporter is on, or the main site's host when they
 * are elsewhere (the hosted page, the editor preview, an email). The hosted
 * page name when the creator has no site.
 */
export async function supportedName(site: Site, origin: string | null): Promise<string> {
  const siteUrl = listedSiteFor(origin, site.siteUrls) ?? site.siteUrls[0];
  if (siteUrl) {
    try {
      return new URL(siteUrl).hostname;
    } catch {
      // Falls through to the hosted page name.
    }
  }
  const page = await getHostedPageBySiteId(site.id);
  return page?.displayName ?? "a creator";
}
