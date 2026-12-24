import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "astro";
import { Window } from "happy-dom";
import quietjar, { type QuietJarOptions } from "../src/index";

const WIDGET_SRC = "https://quietjar.com/js/latest/quietjar.js";
const root = fileURLToPath(new URL("./fixture", import.meta.url));

let workDir: string;

beforeAll(async () => {
  workDir = await mkdtemp(join(tmpdir(), "quietjar-astro-"));
});

afterAll(() => rm(workDir, { recursive: true, force: true }));

async function buildSite(name: string, options?: QuietJarOptions) {
  const outDir = join(workDir, name);
  await build({
    root,
    outDir,
    cacheDir: join(workDir, "cache"),
    configFile: false,
    logLevel: "silent",
    // `astro add` leaves the call without arguments, which the types do not allow.
    integrations: [quietjar(options as QuietJarOptions)],
  });
  const page = (path: string) => readFile(join(outDir, path), "utf8");
  return { home: await page("index.html"), about: await page("about/index.html") };
}

/** Loads the built page's inline script and records each widget script it starts. */
function runPage(html: string) {
  const window = new Window();
  const { document } = window;
  document.write(html);
  const inline = document.head.querySelector("script")?.textContent ?? "";

  const started: string[] = [];
  const append = document.head.append.bind(document.head);
  document.head.append = (...nodes) => {
    append(...nodes);
    started.push(document.head.querySelector("script[src]")?.getAttribute("src") ?? "");
  };
  new Function("window", "document", inline)(window, document);

  return {
    config: (window as unknown as { QuietJar?: QuietJarOptions }).QuietJar,
    started,
    leftover: () => document.querySelectorAll("script[src]").length,
    navigate: () => document.dispatchEvent(new window.Event("astro:after-swap")),
  };
}

describe("a built Astro site", () => {
  test("gets the config and one widget load on every page", async () => {
    const options: QuietJarOptions = {
      site: "qj_test",
      amounts: [3, 5],
      position: { corner: "bottom-left" },
    };
    const { home, about } = await buildSite("every-page", options);

    for (const html of [home, about]) {
      const page = runPage(html);
      expect(page.config).toEqual(options);
      expect(page.started).toEqual([WIDGET_SRC]);
    }
  });

  test("ships no script file of its own", async () => {
    const { home } = await buildSite("no-bundle", { site: "qj_test" });

    expect(home.match(/<script/g)).toHaveLength(1);
    expect(home).not.toContain("/_astro/");
  });

  test("loads the widget once more after each view transition", async () => {
    const { home } = await buildSite("transitions", { site: "qj_test" });
    const page = runPage(home);

    page.navigate();
    page.navigate();

    expect(page.started).toEqual([WIDGET_SRC, WIDGET_SRC, WIDGET_SRC]);
    // A tag left behind would be executed a second time by the ClientRouter.
    expect(page.leftover()).toBe(0);
  });

  test("keeps markup in a label from closing the script", async () => {
    const headline = "</script><img src=x onerror=alert(1)>";
    const { home } = await buildSite("escaping", { site: "qj_test", labels: { headline } });

    expect(home).not.toContain("<img");
    expect(runPage(home).config?.labels?.headline).toBe(headline);
  });

  test("still builds, without the button, when the site key is missing", async () => {
    for (const [name, options] of [
      ["no-options", undefined],
      ["empty-key", { site: "" }],
    ] as const) {
      const { home } = await buildSite(name, options);
      expect(home).toContain("<h1>Home</h1>");
      expect(home).not.toContain("<script");
    }
  });
});
