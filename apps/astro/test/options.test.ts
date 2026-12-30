import { expect, test } from "bun:test";
import { type QuietJarConfig, resolveConfig } from "../../widget/src/config";
import type { QuietJarOptions } from "../src/options";

// The published types cannot import the private widget workspace, so they are a copy. These
// assignments fail the typecheck when the widget gains, drops or changes a setting. The
// reference is left out: it differs per visitor, and these settings are fixed at build time.
type WidgetSettings = Omit<QuietJarConfig, "site" | "api" | "mount" | "ref"> & {
  site: string;
  mount?: { target?: string };
};
type DeepRequired<T> = T extends unknown[]
  ? T
  : T extends object
    ? { [K in keyof T]-?: DeepRequired<NonNullable<T[K]>> }
    : T;
type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false;

const inSync: Same<DeepRequired<QuietJarOptions>, DeepRequired<WidgetSettings>> = true;

test("the widget understands every option group", () => {
  const options: QuietJarOptions = {
    site: "qj_test",
    goal: "qg_test",
    goalReached: "show",
    labels: { headline: "Tip us" },
    position: { corner: "top-left" },
    mount: { target: "#support" },
  };
  expect(inSync).toBe(true);
  expect(resolveConfig(options)).toMatchObject({
    site: "qj_test",
    goal: "qg_test",
    goalReached: "show",
    headline: "Tip us",
    corner: "top-left",
    target: "#support",
  });
});
