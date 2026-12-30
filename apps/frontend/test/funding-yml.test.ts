import { describe, expect, test } from "bun:test";
import { fundingYml } from "../src/lib/funding-yml";

const pageFor = (handle: string) => ({ handle, url: `https://quietjar.com/@${handle}` });

describe("fundingYml", () => {
  test("links the full page address on GitHub and Forgejo", () => {
    expect(Bun.YAML.parse(fundingYml("github", pageFor("my-project")))).toEqual({
      custom: "https://quietjar.com/@my-project",
    });
  });

  test.each(["my-project", "2026", "null", "1e5"])("keeps the CodeFloe handle %s a string", (handle) => {
    expect(Bun.YAML.parse(fundingYml("codefloe", pageFor(handle)))).toEqual({ quietjar: handle });
  });
});
