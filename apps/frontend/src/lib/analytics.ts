/** Our own analytics. Only quietjar.com reports to it, so a self-hosted copy sends its visitors nowhere. */
export const ANALYTICS_ORIGIN = "https://umami.quietjar.com";

export function reportsToAnalytics(site: string): boolean {
  return new URL(site).origin === "https://quietjar.com";
}
