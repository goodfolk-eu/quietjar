const PRODUCTION_ORIGIN = "https://quietjar.com";
const BUNDLE_PATH = "/js/latest/quietjar.js";

const override = import.meta.env.PUBLIC_WIDGET_URL as string | undefined;
const siteOrigin = (import.meta.env.PUBLIC_FRONTEND_URL as string | undefined) ?? PRODUCTION_ORIGIN;
const deployedSrc = new URL(BUNDLE_PATH, siteOrigin).href;

// Dev loads the local bundle: the deployed bundle at the customer URL would be
// older than this checkout. Dev can still target another origin with
// PUBLIC_WIDGET_URL.
export const WIDGET_SRC = override ?? (import.meta.env.DEV ? BUNDLE_PATH : deployedSrc);

// The snippet is pasted into a live site, so it points at a deployed bundle
// rather than the origin serving the dashboard, which is localhost in dev.
export const EMBED_SRC =
  override ?? (import.meta.env.DEV ? new URL(BUNDLE_PATH, PRODUCTION_ORIGIN).href : deployedSrc);
