import { expect, test } from "bun:test";
import { fileURLToPath } from "node:url";

// The site, articles and README say "about 13 kB gzipped". When this fails, shrink the bundle or
// update that number everywhere: git grep "13 kB".
const CLAIMED_GZIP_KB = 13;

test("the bundle is no larger than the size we advertise", async () => {
  const { outputs } = await Bun.build({
    entrypoints: [fileURLToPath(new URL("../src/index.ts", import.meta.url))],
    target: "browser",
    format: "iife",
    minify: true,
  });
  const gzipped = Bun.gzipSync(await outputs[0].arrayBuffer()).byteLength;

  expect(Math.round(gzipped / 1000)).toBeLessThanOrEqual(CLAIMED_GZIP_KB);
});
