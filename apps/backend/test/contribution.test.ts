import { describe, expect, test } from "bun:test";
import { contributionAmount } from "../src/pay/contribution";

describe("contributionAmount", () => {
  test("takes the chosen percentage of the donation", () => {
    expect(contributionAmount(1000, 2)).toBe(20);
    expect(contributionAmount(1000, 100)).toBe(1000);
  });

  test("is nothing at 0%", () => {
    expect(contributionAmount(1000, 0)).toBe(0);
  });

  test("rounds a partial cent down, in the creator's favour", () => {
    expect(contributionAmount(333, 2)).toBe(6);
    expect(contributionAmount(49, 2)).toBe(0);
  });
});
