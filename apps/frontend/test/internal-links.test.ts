import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { findBrokenLinks } from "../src/integrations/internal-links";

const SITE = "https://quietjar.com";

describe("findBrokenLinks", () => {
  let dist: string;

  const write = async (file: string, content = "") => {
    const target = join(dist, file);
    await mkdir(dirname(target), { recursive: true });
    await writeFile(target, content);
  };

  beforeEach(async () => {
    dist = await mkdtemp(join(tmpdir(), "quietjar-links-"));
    await write("en/dashboard/index.html");
    await write("en/articles/rss.xml");
  });

  afterEach(() => rm(dist, { recursive: true, force: true }));

  test("reports relative and absolute links to pages that were not built", async () => {
    await write(
      "en/pricing/index.html",
      `<a href="/dashboard/">a</a><a href="${SITE}/gone/">b</a><a href="/en/dashboard/">c</a>`,
    );
    expect(await findBrokenLinks(dist, SITE)).toEqual([
      { page: "/en/pricing/", href: "/dashboard/" },
      { page: "/en/pricing/", href: `${SITE}/gone/` },
    ]);
  });

  test("accepts built pages, files, fragments, hosted pages and other origins", async () => {
    await write(
      "index.html",
      `<a href="/">home</a>
       <a href="#top">top</a>
       <a href="/en/dashboard?tab=1#goals">dashboard</a>
       <a href="/en/articles/rss.xml">feed</a>
       <a href="/@sam">hosted</a>
       <a href="mailto:hello@quietjar.com">mail</a>
       <a href="https://example.com/gone/">external</a>`,
    );
    expect(await findBrokenLinks(dist, SITE)).toEqual([]);
  });
});
