# @quietjar/astro

Adds the [QuietJar](https://quietjar.com) support button to every page of your Astro site. Visitors pay on your page with Apple Pay, Google Pay, cards or iDEAL | Wero. Give the button a goal and it hides once the goal is met.

## Install

```bash
npx astro add @quietjar/astro
```

Then fill in your public site key from the [QuietJar dashboard](https://quietjar.com):

```js
// astro.config.mjs
import { defineConfig } from "astro/config";
import quietjar from "@quietjar/astro";

export default defineConfig({
  integrations: [quietjar({ site: "qj_your_site_id" })],
});
```

Run `astro dev` and the button floats in the bottom right corner. Without a site key, the integration logs a warning and leaves the button out.

Payments are only accepted from the site address you registered in the dashboard, so the button shows on `localhost` but cannot take a payment there.

To install by hand, run `npm install @quietjar/astro` and add the same lines to your config. The package works with Astro 5, 6 and 7.

## Settings

The integration takes the same settings as the `window.QuietJar` object in the regular snippet:

```js
quietjar({
  site: "qj_your_site_id",
  goal: "qg_your_goal_id",
  currency: "eur",
  amounts: [3, 5, 10],
  labels: { headline: "Support this site" },
  style: { color: "#0369a1", font: "rounded" },
  position: { corner: "bottom-left" },
});
```

The [settings reference](https://quietjar.com/en/developers/) lists every setting with its default. The types ship with the package, so your editor completes them too.

## Show the button inside a page

Point `mount.target` at a CSS selector:

```js
quietjar({
  site: "qj_your_site_id",
  mount: { target: "#support" },
});
```

Then add the element where you want the button:

```astro
<div id="support"></div>
```

Pages without that element show the button in the corner. The corner button never moves your content. An inline button takes up space when it appears, so put it at the end of an article or in a sidebar.

## Open the checkout from your own button

```astro
<button type="button" onclick="window.QuietJar.open()">Support this site</button>
```

## View transitions

They work without extra setup. If your site uses `<ClientRouter />`, the button comes back after each navigation.

## What it adds to your pages

One inline script in the `<head>` holds your settings and loads `https://quietjar.com/js/latest/quietjar.js` in the background. Nothing is added to your site's own JavaScript bundle.

If you use Astro's `security.csp`, Astro hashes the inline script for you. Add `https://quietjar.com` to `scriptDirective.resources` so the browser can load the widget. The checkout also loads Stripe, so allow `https://js.stripe.com` as well.

## License

This package is released under the [MIT license](LICENSE). The rest of the [QuietJar repository](https://codefloe.com/Goodfolk.eu/quietjar), including the widget this package loads, is AGPL-3.0.
