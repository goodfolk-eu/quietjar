/**
 * Internal Links Integration
 *
 * Fails the build when a page links to a path on this site that the build did
 * not produce. Redirects count as produced, because Astro writes a page for each.
 */
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { AstroIntegration } from "astro";
import { parse } from "node-html-parser";

export interface BrokenLink {
  page: string;
  href: string;
}

// Served by a CDN edge rule, so these never exist in the build output.
const HOSTED_PAGE = /^\/@[^/]+\/?$/;

export async function findBrokenLinks(distDir: string, site: string): Promise<BrokenLink[]> {
  const entries = await fs.readdir(distDir, { recursive: true, withFileTypes: true });
  const files = new Set(
    entries
      .filter((entry) => entry.isFile())
      .map((entry) => {
        const file = path.relative(distDir, path.join(entry.parentPath, entry.name));
        return `/${file.split(path.sep).join("/")}`;
      }),
  );
  const { origin } = new URL(site);

  const resolves = (pathname: string) =>
    HOSTED_PAGE.test(pathname) ||
    files.has(pathname) ||
    files.has(`${pathname.replace(/\/$/, "")}/index.html`);

  const broken: BrokenLink[] = [];
  for (const file of [...files].filter((name) => name.endsWith(".html")).sort()) {
    const page = file.replace(/index\.html$/, "");
    const root = parse(await fs.readFile(path.join(distDir, file), "utf-8"));
    const hrefs = new Set(
      root.querySelectorAll("a[href]").map((a) => a.getAttribute("href") ?? ""),
    );
    for (const href of hrefs) {
      const base = new URL(page, origin);
      const url = URL.canParse(href, base) ? new URL(href, base) : undefined;
      if (!url) {
        broken.push({ page, href });
        continue;
      }
      if (url.origin === origin && !resolves(decodeURI(url.pathname))) broken.push({ page, href });
    }
  }
  return broken;
}

export function internalLinks(): AstroIntegration {
  let site = "";

  return {
    name: "internal-links",
    hooks: {
      "astro:config:done": ({ config }) => {
        site = config.site ?? "http://localhost";
      },
      "astro:build:done": async ({ dir, logger }) => {
        const broken = await findBrokenLinks(fileURLToPath(dir), site);
        if (broken.length > 0) {
          const list = broken.map(({ page, href }) => `  ${page} -> ${href}`).join("\n");
          throw new Error(`[internal-links] ${broken.length} broken internal links:\n${list}`);
        }
        logger.info("All internal links resolve");
      },
    },
  };
}
