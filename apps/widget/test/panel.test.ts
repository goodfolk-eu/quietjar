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

  test("sends the site's reference along, and leaves it out when there is none", async () => {
    const bodies: Record<string, unknown>[] = [];
    globalThis.fetch = (async (_url: string, init?: RequestInit) => {
      bodies.push(JSON.parse(String(init?.body)) as Record<string, unknown>);
      return new Response(JSON.stringify({ error: "rate_limited" }), { status: 429 });
    }) as unknown as typeof fetch;
    const stripe = window as unknown as { Stripe?: unknown };
    stripe.Stripe = () => ({});

    try {
      for (const ref of ["abc123", undefined]) {
        const { panel } = mount({ amounts: [2, 4], currency: "eur", ref });
        panel.querySelector<HTMLButtonElement>(".quietjar-panel__submit")?.click();
        await new Promise((resolve) => setTimeout(resolve, 0));
      }
      expect(bodies[0]?.ref).toBe("abc123");
      expect(bodies[1]).not.toHaveProperty("ref");
    } finally {
      delete stripe.Stripe;
    }
  });
});

describe("minimum amount", () => {
  function find<T extends HTMLElement>(panel: HTMLElement, selector: string): T {
    const element = panel.querySelector<T>(selector);
    if (!element) throw new Error(`${selector} is missing`);
    return element;
  }

  function choices(panel: HTMLElement): (string | null)[] {
    return Array.from(panel.querySelectorAll(".quietjar-panel__amount"), (el) => el.textContent);
  }

  function enter(panel: HTMLElement, value: string): void {
    const custom = find<HTMLInputElement>(panel, ".quietjar-panel__custom");
    custom.value = value;
    custom.dispatchEvent(new Event("input"));
  }

  test("shows only the custom field when every preset is below the minimum", () => {
    const { panel } = mount({ amounts: [2, 4], minAmount: 5 });
    expect(choices(panel)).toEqual([]);
    expect(find(panel, ".quietjar-panel__custom").hidden).toBe(false);
    expect(find<HTMLButtonElement>(panel, ".quietjar-panel__submit").disabled).toBe(true);
    expect(find(panel, ".quietjar-panel__notice").hidden).toBe(true);
  });

  test("names the minimum for a lower custom amount, until it is high enough", () => {
    const { panel } = mount({ amounts: [5, 10], minAmount: 5 });
    const notice = find(panel, ".quietjar-panel__notice");
    const submit = find<HTMLButtonElement>(panel, ".quietjar-panel__submit");
    expect(notice.hidden).toBe(true);

    find(panel, ".quietjar-panel__amount--other").click();
    enter(panel, "4");
    expect(notice.hidden).toBe(false);
    expect(notice.textContent).toBe("The minimum is €5.");
    expect(submit.disabled).toBe(true);

    enter(panel, "5");
    expect(notice.hidden).toBe(true);
    expect(submit.disabled).toBe(false);
  });

  async function payRefusedWith(body: Record<string, unknown>): Promise<HTMLElement> {
    globalThis.fetch = (async () =>
      new Response(JSON.stringify(body), { status: 400 })) as unknown as typeof fetch;
    const stripe = window as unknown as { Stripe?: unknown };
    stripe.Stripe = () => ({});
    try {
      const { panel } = mount({ amounts: [2, 4, 10, 20], currency: "eur" });
      find(panel, ".quietjar-panel__amount--other").click();
      enter(panel, "3");
      find(panel, ".quietjar-panel__submit").click();
      await new Promise((resolve) => setTimeout(resolve, 0));
      return panel;
    } finally {
      delete stripe.Stripe;
    }
  }

  test("takes over a higher minimum from the server when the snippet is outdated", async () => {
    const panel = await payRefusedWith({ error: "below_minimum", minimum: 5, currency: "eur" });
    expect(choices(panel)).toEqual(["€10", "€20", "Other"]);
    const notice = find(panel, ".quietjar-panel__notice");
    expect(notice.hidden).toBe(false);
    expect(notice.textContent).toBe("The minimum is €5.");
    expect(find(panel, ".quietjar-panel__submit").textContent).toBe("Support €10");

    const focused = (panel.getRootNode() as ShadowRoot).activeElement;
    expect(focused?.textContent).toBe("€10");
    expect(focused?.getAttribute("aria-describedby")).toBe(notice.id);
  });

  test("drops the notice once the supporter goes on with an allowed amount", async () => {
    const panel = await payRefusedWith({ error: "below_minimum", minimum: 5, currency: "eur" });
    globalThis.fetch = (async () =>
      new Response(JSON.stringify({ error: "rate_limited" }), {
        status: 429,
      })) as unknown as typeof fetch;
    const stripe = window as unknown as { Stripe?: unknown };
    stripe.Stripe = () => ({});
    try {
      find(panel, ".quietjar-panel__submit").click();
      await new Promise((resolve) => setTimeout(resolve, 0));
      find(panel, ".quietjar-panel__submit").click();
    } finally {
      delete stripe.Stripe;
    }
    expect(find(panel, ".quietjar-panel__submit").textContent).toBe("Support €10");
    expect(find(panel, ".quietjar-panel__notice").hidden).toBe(true);
  });

  test("does not show a minimum that is in another currency than the widget's", async () => {
    const panel = await payRefusedWith({
      error: "below_minimum",
      minimum: 20_000,
      currency: "idr",
    });
    expect(find(panel, ".quietjar-panel__error").textContent).toBe("Choose a different amount.");
  });
});
