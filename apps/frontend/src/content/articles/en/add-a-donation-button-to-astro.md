---
title: How to add a donation button to an Astro site
description: Run npx astro add @quietjar/astro and add your site key. The button then shows on every page. Prefer no package? Two script tags do the same.
publishedDate: 2026-11-16
updatedDate: 2026-12-24
pillar: audience
readNext:
  - how-to-add-a-donation-goal-progress-bar-to-your-website
  - cover-your-hosting-bill-with-a-monthly-goal
  - how-much-does-a-donate-button-make
draft: false
faq:
  - question: How do I add a donate button to my Astro site?
    answer: Run npx astro add @quietjar/astro, then put your site key in astro.config.mjs. The button shows on every page. If you prefer no package, paste the QuietJar script tags into your base layout instead.
  - question: Do I need the package, or can I use a script tag?
    answer: Both work and show the same button. The package saves you from editing layouts and handles view transitions for you. With script tags, add is:inline to both so Astro ships them exactly as you wrote them.
  - question: Does the donate button work with Astro view transitions?
    answer: Yes. The @quietjar/astro package handles them without extra setup. If you use the script tags, add data-astro-rerun to both, or the button disappears after the first click on a link.
  - question: Can I use my own button instead of the floating one?
    answer: Yes. Call window.QuietJar.open() from any button or link and the checkout opens right on the page. You can also place the widget inside your page with the mount.target setting.
  - question: Will a donate button slow down my Astro site?
    answer: The QuietJar script is about 13 kB gzipped and loads in around 40 ms on a cold cache. It floats in a fixed corner layer, so it causes no layout shift, and Stripe's payment code only loads when someone opens the checkout.
---

To add a donation button to an Astro site, run `npx astro add @quietjar/astro` and put your site key in `astro.config.mjs`. The button then shows up on every page. Supporters pay right on your page, with Apple Pay, Google Pay, cards or iDEAL | Wero.

The usual advice is to link to Ko-fi or [a Stripe payment page](/articles/can-you-use-stripe-to-accept-donations/). A link like that works, but visitors leave your site to pay, and the button asks forever. This guide shows the QuietJar way, with a goal that ends. We ran every step on a fresh Astro 7.5 site in December 2026.

## What do you need before you start?

You need a QuietJar account and your site key. Sign up with your email, add your site address and your payout details, and the dashboard shows a snippet with your key in it. The key starts with `qj_` and is public, so it can sit in your config file.

Payments are only accepted from the site address you registered. A copied key on someone else's site cannot take payments for you.

## How do you add the donation button with the Astro integration?

One command installs the [@quietjar/astro](https://www.npmjs.com/package/@quietjar/astro) package. Your layouts stay as they are.

### 1. Run astro add

```bash
npx astro add @quietjar/astro
```

Astro asks you to confirm twice. First it installs the package, then it adds two things to `astro.config.mjs`: the import and a call to `quietjar()`.

### 2. Add your site key

`astro add` cannot know your key, so it leaves the call empty. Put your key in:

```js
// astro.config.mjs
import { defineConfig } from 'astro/config';

import quietjar from '@quietjar/astro';

export default defineConfig({
  integrations: [quietjar({ site: "qj_your_site_id" })]
});
```

Forgot this step? Your site still builds, but the button stays off and Astro prints a warning that the site key is missing.

### 3. Check it in your browser

Run `npm run dev` and open your site. The button floats in the bottom right corner by default. For the production version, use `npm run build` and `npm run preview`.

The integration adds one short inline script to the `<head>` of every page. It holds your settings and loads the QuietJar widget. Nothing goes into your own JavaScript bundle.

## How do you add the button with script tags instead?

Paste the snippet from your dashboard just before `</body>` and add `is:inline` to both tags. This suits you if you do not want another package, or if the button belongs only on pages that use one layout.

Most Astro sites have a base layout in `src/layouts/`, often called `Layout.astro` or `BaseLayout.astro`. Here is a complete one with the snippet in place:

```astro
---
interface Props {
  title: string;
}

const { title } = Astro.props;
---

<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width" />
    <title>{title}</title>
  </head>
  <body>
    <slot />

    <script is:inline>
      window.QuietJar = { site: "qj_your_site_id" };
    </script>
    <script is:inline src="https://quietjar.com/js/latest/quietjar.js" async></script>
  </body>
</html>
```

Use either the package or the script tags, not both.

### Why is:inline matters

By default, Astro processes every `<script>` tag that has no attributes other than `src`. The [Astro docs on script processing](https://docs.astro.build/en/guides/client-side-scripts/) say `is:inline` opts a script out of that. We checked what happens without it, and Astro turned the config script into this:

```html
<script type="module">window.QuietJar={site:`qj_your_site_id`};</script>
```

It is no longer the code you wrote, and module scripts run on a different schedule than plain ones. The second tag has `async`, so Astro already leaves it alone. Adding `is:inline` to both makes your intent clear. In our build, both tags came out exactly as written.

## How do you show a goal on the button?

Create a goal in your dashboard, then add its id to your settings. The button turns into a small card with a progress meter that updates as donations come in.

```js
quietjar({
  site: "qj_your_site_id",
  goal: "qg_your_goal_id",
})
```

The integration takes the same settings as the script tag. If you use the script tags, put the same lines in the `window.QuietJar` object.

A goal is either **monthly**, which starts again on the first of each month, or **lifetime**, which keeps counting. A monthly goal fits a running cost like hosting. We wrote a full guide on [covering your hosting bill with a monthly goal](/articles/cover-your-hosting-bill-with-a-monthly-goal/).

By default the widget hides itself once the goal is met, and comes back when the next month starts. If you would rather keep taking donations, set `goalReached` to `"show"` or `"show-with-bar"`. There is more on why hiding works in [a donate button that disappears when the goal is met](/articles/donate-button-that-disappears-when-goal-is-met/).

## Can you put the button inside a page instead of the corner?

Yes. Set `mount.target` to a CSS selector, and the widget renders inside that element instead of floating in the corner.

```js
quietjar({
  site: "qj_your_site_id",
  goal: "qg_your_goal_id",
  mount: { target: "#support" },
})
```

Then add an empty element wherever you want the card, for example at the end of your blog post layout:

```astro
<div id="support"></div>
```

Pages without a `#support` element fall back to the floating corner. So one config can give you an inline card on blog posts and a corner button everywhere else.

The corner button sits in a fixed layer and never moves your content, but an inline card takes up space in the page. Put the slot where nothing important sits below it, like the end of an article or a sidebar, so the card does not push text down as it appears.

## How do you open the checkout from your own button?

Call `window.QuietJar.open()`. The checkout opens right there on the page, next to the widget when it is visible, and centered when it is not.

```astro
<button type="button" onclick="window.QuietJar.open()">
  Support this site
</button>
```

Astro passes the `onclick` attribute through unchanged, which we confirmed in the build output. The call always opens the checkout, even for a visitor the widget has stepped back for. That makes it a good fit for a "Support" link in your footer or a line at the end of each post.

## Does it work with Astro view transitions?

Yes. With the integration you do not have to do anything: we clicked through a site with `<ClientRouter />`, and the button came back on every page.

With the script tags, add `data-astro-rerun` to both:

```astro
<script is:inline data-astro-rerun>
  window.QuietJar = { site: "qj_your_site_id" };
</script>
<script is:inline data-astro-rerun src="https://quietjar.com/js/latest/quietjar.js" async></script>
```

Here is why. The [Astro view transitions docs](https://docs.astro.build/en/guides/view-transitions/) say the ClientRouter replaces the whole `<body>` on every navigation. The widget lives in the body, so it goes too. The router also skips scripts that already ran on an earlier page, so nothing brings the widget back.

Both methods load the widget again after each navigation. The browser serves the script from its cache, so this does not mean a new download each time.

## Does a donation button slow down your Astro site?

Barely. Astro sites tend to be fast, and a support button should not change that. Here is what the QuietJar script adds, from our [developer page](/developers/):

| What | Value |
| --- | --- |
| Script size | About 42 kB, or 13 kB gzipped |
| Load time | Around 40 ms on a cold cache |
| Layout shift | Zero, the button floats in a fixed corner layer |
| Payment code | Stripe's code loads only when someone opens the checkout |
| Cookies | None, so no cookie banner needed |

The script loads in the background with both methods, so the browser never waits for it before it shows your page. Your content comes first, then the button.

Want to check before you add it? The script is [open source](https://codefloe.com/Goodfolk.eu/quietjar), so you can read every line that runs on your page.

## Which donation option fits your Astro site?

It depends on what you want the button to do. Here is how the common options compare, checked in November 2026:

| | Where supporters pay | Goal progress on your site | Hides when the goal is met |
| --- | --- | --- | --- |
| Link to a Stripe payment link | On a Stripe-hosted page | Not that we found | No |
| Ko-fi or Buy Me a Coffee widget | On your page | No, goals live on their profile pages | No |
| QuietJar | On your page | Yes, in the button | Yes, by default |

A plain link is the simplest choice. It needs no JavaScript at all, and [Stripe Payment Links](https://docs.stripe.com/payment-links) handle the checkout on a Stripe-hosted page. Supporters do leave your site to pay, though.

Ko-fi and Buy Me a Coffee both have widgets that take payment on your page, and [Buy Me a Coffee says](https://help.buymeacoffee.com/en/articles/10206530-creative-ways-to-share-your-buy-me-a-coffee-page) its widget lets supporters "donate without leaving your site". They also have large communities, memberships and shops. If you need those, they are a good pick, and we compared more [Buy Me a Coffee alternatives](/articles/best-buy-me-a-coffee-alternatives/) too. But does your visitor ever see how close you are to covering this month's costs?

QuietJar fits best when you have a real cost to cover and want the ask to end when it is covered. For a wider look, see [the best donation widgets for your website](/articles/best-donation-widgets-for-your-website/).

## The short version

Run `npx astro add @quietjar/astro`, add your site key and attach a goal. View transitions work without extra setup. Prefer script tags? Paste them into your base layout with `is:inline`. Every other setting, from colors to preset amounts, is on the [developer page](/developers/).

You can [add QuietJar to your Astro site](/) in a few minutes. There is [no platform fee and no monthly fee](/pricing/): only Stripe's processing, plus an optional contribution to QuietJar that you choose yourself.
