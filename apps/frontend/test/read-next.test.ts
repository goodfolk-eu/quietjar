import { describe, expect, test } from "bun:test";
import { resolveReadNext } from "../src/lib/read-next";

const article = (id: string, readNext: string[] = [], draft = false) => ({
  id,
  data: { draft, readNext },
});

describe("resolveReadNext", () => {
  const paypal = article("en/paypal");
  const stripe = article("en/stripe");
  const others = [paypal, article("nl/stripe"), stripe, article("en/unfinished", [], true)];

  test("returns the picks in the chosen order, from the article's own locale", () => {
    const entry = article("en/widgets", ["stripe", "paypal"]);
    expect(resolveReadNext(entry, [entry, ...others])).toEqual([stripe, paypal]);
  });

  test.each([
    { name: "a slug that does not exist", id: "en/widgets", pick: "gone", error: "not a published article" },
    {
      name: "an article from another locale",
      id: "nl/widgets",
      pick: "paypal",
      error: "not a published article",
    },
    { name: "a draft", id: "en/widgets", pick: "unfinished", error: "not a published article" },
    { name: "the article itself", id: "en/widgets", pick: "widgets", error: "picks itself" },
  ])("rejects $name", ({ id, pick, error }) => {
    const entry = article(id, [pick]);
    expect(() => resolveReadNext(entry, [entry, ...others])).toThrow(error);
  });
});
