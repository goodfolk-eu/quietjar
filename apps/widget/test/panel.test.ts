import { afterEach, describe, expect, test } from "bun:test";
import "./setup";
import { resolveConfig } from "../src/config";
import { readDonation } from "../src/donation";
import { mountPanel, paymentContainer } from "../src/mount";

const realFetch = globalThis.fetch;

function setURL(search: string): void {
  (window as unknown as { happyDOM: { setURL(url: string): void } }).happyDOM.setURL(
    `https://localhost/@creator${search}`,
  );
}

afterEach(() => {
  document.body.innerHTML = "";
  localStorage.clear();
  globalThis.fetch = realFetch;
  setURL("");
});

function mount(overrides: Parameters<typeof resolveConfig>[0] = {}) {
  const target = document.createElement("div");
  document.body.append(target);
  const host = mountPanel(resolveConfig({ site: "qj_test", ...overrides }), target);
  const panel = host.shadowRoot?.querySelector<HTMLElement>(".quietjar-panel");
  if (!panel) throw new Error("panel did not mount");
  return { host, target, panel };
}

describe("embedded panel", () => {
  test("mounts inside the target, already open on the amount step", () => {
    const { host, target, panel } = mount({ amounts: [2, 4], currency: "eur" });
    expect(host.parentElement).toBe(target);
    expect(panel.hidden).toBe(false);
    expect(panel.classList.contains("quietjar-panel--embedded")).toBe(true);
    const amounts = Array.from(panel.querySelectorAll(".quietjar-panel__amount"), (el) =>
      el.textContent?.trim(),
    );
    expect(amounts).toEqual(["€2", "€4", "Other"]);
  });

  test("has no minimize control or footer of its own", () => {
    const { panel } = mount();
    expect(panel.querySelector(".quietjar-panel__minimize")).toBeNull();
    expect(panel.querySelector(".quietjar-panel__footer")).toBeNull();
  });

  test("cannot be closed, by Escape or otherwise", () => {
    const { host, panel } = mount();
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    paymentContainer(host)?.close();
    expect(panel.hidden).toBe(false);
    expect(paymentContainer(host)?.isOpen()).toBe(true);
  });

  test("thanks a supporter back from a redirect without hiding the creator's widget", async () => {
    setURL("?qj_donation=cs_test_1");
    globalThis.fetch = (async () =>
      new Response(JSON.stringify({ status: "paid" }), {
        headers: { "content-type": "application/json" },
      })) as unknown as typeof fetch;

    const { panel } = mount();
    await new Promise((resolve) => setTimeout(resolve, 0));
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(panel.querySelector(".quietjar-panel__thanks")).not.toBeNull();
    expect(window.location.search).toBe("");
    expect(readDonation()).toBeNull();
  });

  test("thanks a monthly supporter back from a redirect and says it repeats", async () => {
    setURL("?qj_donation=cs_test_1");
    globalThis.fetch = (async () =>
      new Response(JSON.stringify({ status: "paid", monthly: true }), {
        headers: { "content-type": "application/json" },
      })) as unknown as typeof fetch;

    const { panel } = mount();
    await new Promise((resolve) => setTimeout(resolve, 0));
    await new Promise((resolve) => setTimeout(resolve, 0));

    const thanks = Array.from(panel.querySelectorAll(".quietjar-panel__thanks"), (el) =>
      el.textContent?.trim(),
    );
    expect(thanks.some((text) => text?.includes("repeats every month"))).toBe(true);
  });
});

describe("monthly donations", () => {
  function monthlyBox(panel: HTMLElement): HTMLInputElement | null {
    return panel.querySelector<HTMLInputElement>(".quietjar-panel__monthly input");
  }

  function submitLabel(panel: HTMLElement): string | undefined {
    return panel.querySelector(".quietjar-panel__submit")?.textContent?.trim();
  }

  test("offers the option unticked, and labels the amount per month once ticked", () => {
    const { panel } = mount({ amounts: [2, 4], currency: "eur" });
    const box = monthlyBox(panel);
    expect(box?.checked).toBe(false);
    expect(submitLabel(panel)).toBe("Support €4");

    if (!box) throw new Error("no monthly option");
    box.checked = true;
    box.dispatchEvent(new Event("change"));
    expect(submitLabel(panel)).toBe("Support €4 / month");
  });

  test("leaves the option out when the creator turned it off", () => {
    const { panel } = mount({ monthly: false });
    expect(monthlyBox(panel)).toBeNull();
  });

  test("asks for a monthly session only when the box is ticked", async () => {
    const bodies: Record<string, unknown>[] = [];
    globalThis.fetch = (async (_url: string, init?: RequestInit) => {
      bodies.push(JSON.parse(String(init?.body)) as Record<string, unknown>);
      return new Response(JSON.stringify({ error: "rate_limited" }), { status: 429 });
    }) as unknown as typeof fetch;
    const stripe = window as unknown as { Stripe?: unknown };
    stripe.Stripe = () => ({});

    try {
      const { panel } = mount({ amounts: [2, 4], currency: "eur" });
      panel.querySelector<HTMLButtonElement>(".quietjar-panel__submit")?.click();
      await new Promise((resolve) => setTimeout(resolve, 0));
      panel.querySelector<HTMLButtonElement>(".quietjar-panel__submit")?.click();
      await new Promise((resolve) => setTimeout(resolve, 0));

      const box = monthlyBox(panel);
      if (!box) throw new Error("no monthly option");
      box.checked = true;
      box.dispatchEvent(new Event("change"));
      panel.querySelector<HTMLButtonElement>(".quietjar-panel__submit")?.click();
      await new Promise((resolve) => setTimeout(resolve, 0));

      expect(bodies[0]?.monthly).toBeUndefined();
      expect(bodies[1]?.monthly).toBe(true);
    } finally {
      delete stripe.Stripe;
    }
  });
});
