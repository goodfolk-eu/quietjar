import { describe, expect, test } from "bun:test";
import { reportsToAnalytics } from "../src/lib/analytics";

describe("reportsToAnalytics", () => {
  test("is on for quietjar.com", () => {
    expect(reportsToAnalytics("https://quietjar.com/")).toBe(true);
  });

  test("is off for a self-hosted copy and for local work", () => {
    expect(reportsToAnalytics("https://donate.example.com")).toBe(false);
    expect(reportsToAnalytics("https://quietjar.com.example.org")).toBe(false);
    expect(reportsToAnalytics("http://localhost:4321")).toBe(false);
  });
});
