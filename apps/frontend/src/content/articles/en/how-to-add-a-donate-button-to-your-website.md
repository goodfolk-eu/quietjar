---
title: How to add a donate button to your website
description: "Four ways to add a donate button: PayPal, a payment link, a page like Ko-fi, or a widget. See the setup steps and what you keep of a €5 gift."
publishedDate: 2026-12-30
pillar: audience
readNext:
  - paypal-donate-button
  - add-a-donation-button-to-astro
  - add-a-donation-button-to-hugo
draft: false
faq:
  - question: How do I add a donate button to my website for free?
    answer: All four ways are free to set up. The simplest is a normal button that links to a PayPal donation link, a Stripe payment link or your Ko-fi page. You only pay when someone gives. On a €5 donation with a European card that is €0.33 with Stripe and €0.52 with PayPal in the Netherlands.
  - question: Can I add a donate button without being a charity?
    answer: Yes, in most countries. PayPal, Ko-fi, Buy Me a Coffee, Liberapay and QuietJar all accept individuals. Stripe does too, but it treats money for your work as a tip and has stricter rules for donations. Some countries limit donations to people who are not registered, so check your local rules.
  - question: Which donate button has the lowest fees?
    answer: On a €5 gift with a standard European card, a Stripe payment link, Ko-fi with Standard switched off and QuietJar at 0% contribution all leave you €4.67. PayPal leaves €4.48 in the Netherlands. Rates differ per country.
  - question: Can people donate without leaving my website?
    answer: Yes, with a widget. Ko-fi, Buy Me a Coffee and QuietJar all have one that takes the payment on your own page. PayPal has a pop-up version of its button that opens on top of your page.
  - question: What is the HTML for a donate button?
    answer: The simplest version is a link, such as <a href="https://example.com/your-donation-link">Donate</a>. Replace the address with your own donation link from PayPal, Stripe or Ko-fi, and style it like the other buttons on your site.
---

To add a donate button to your website, create a donation link with PayPal, Stripe or Ko-fi and put it behind a button. That takes a few minutes and works on almost every site. If you want people to pay on your own page, paste in the code of a donation widget instead.

Which one should you pick?

- **Your supporters already use PayPal:** a [PayPal button](#1-a-paypal-button).
- **You want a plain link with low fees:** a [Stripe payment link](#2-a-payment-link-from-stripe).
- **You have no page about your work yet, or want members:** a [page on Ko-fi, Buy Me a Coffee or Liberapay](#3-a-page-on-ko-fi-buy-me-a-coffee-or-liberapay).
- **You want the payment to happen on your site:** an [embedded widget](#4-a-widget-on-your-own-page).

We make one of those widgets, QuietJar, so keep that in mind. We checked the fees and rules on each company's own site on 30 December 2026.

## How do the four ways compare?

The amounts are what you keep when someone gives 5, once, with a standard card from your own region.

| | Best for | You keep of 5 | What the donor sees |
| --- | --- | --- | --- |
| PayPal button | Supporters who use PayPal | €4.48 | A PayPal page or pop-up, with PayPal or a card |
| Stripe payment link | A simple link with low fees | €4.67 | A payment page hosted by Stripe |
| Ko-fi page, Standard off | One-off tips, a shop, members | €4.67 | Your Ko-fi page |
| Ko-fi page, Standard on (default) | The same, with all features | €4.42 | Your Ko-fi page |
| Buy Me a Coffee page | Tips and members in one place | $4.30 with a US card, $4.23 with others, before payout fees | Your Buy Me a Coffee page |
| Liberapay page | Donations that repeat | About €4.85, on average | Your Liberapay profile |
| QuietJar widget | A real cost on your own site | €4.57, or €4.67 at 0% contribution | A small panel on your page |

The euro amounts use the Dutch rates of [Stripe](https://stripe.com/en-nl/pricing) (1.5% + €0.25) and [PayPal](https://www.paypal.com/nl/business/paypal-business-fees) (3.40% + €0.35). Your country can have other rates. Ko-fi amounts are for a card through Stripe, and Liberapay's comes from [its own average of 3%](https://liberapay.com/about/faq) for payments of all sizes.

[Buy Me a Coffee](https://help.buymeacoffee.com/en/articles/8105744-how-to-calculate-charges-on-your-payment) lists its fees in dollars: 5%, plus 2.9% + $0.30 for processing. Cards from outside the US cost 1.5% more. Each payout to your bank costs 0.5% + $0.50 in the US and 1.25% + $0.50 elsewhere, and all the gifts in that payout share it.

## 1. A PayPal button

**Who it suits:** sites whose supporters already have PayPal, and people who want a name everybody knows. You can use a personal or a business account.

**What it costs:** nothing to set up. In the Netherlands you pay 3.40% + €0.35, so €0.52 on a €5 gift. In the United States it is 2.89% + $0.49, so $0.63 on $5.

**What the donor sees:** a page on PayPal, or a pop-up over your page. They log in to PayPal or fill in a card form.

How to set it up:

1. Log in at [paypal.com/donate/buttons](https://www.paypal.com/donate/buttons).
2. Choose **Customize a button** for code, or **Get a link** if you only want a link.
3. Set the text, the currency and the amounts.
4. Publish, then paste the code or the link into your site.

Read our [PayPal donate button guide](/articles/paypal-donate-button/) before you start. It explains which account you need, how to add the button to Squarespace and why PayPal sometimes holds your money.

## 2. A payment link from Stripe

**Who it suits:** people who want low fees and do not need a page or a goal. You need a Stripe account, and you can sign up as an individual who runs an activity, such as a blog.

**What it costs:** €0.33 on a €5 gift with a standard European card, or €0.29 with iDEAL | Wero. There is no monthly fee.

**What the donor sees:** a payment page hosted by Stripe, with your title and text.

How to set it up, from [Stripe's donation guide](https://support.stripe.com/questions/how-to-accept-donations-through-stripe):

1. Create a new payment link in the Stripe Dashboard.
2. Under **Select type**, choose **Customers choose what to pay**.
3. Add a title and say what the money is for.
4. Under **Advanced options**, change the button from "pay" to "donate" if you collect donations.
5. Click **Create link** and copy it.

Then put the link behind a button on your site:

```html
<a href="https://donate.stripe.com/your-link">Support this site</a>
```

Stripe can also make a [ready-made button](https://docs.stripe.com/payment-links/buy-button) for you, as a small script.

Two limits. With a link where people choose the amount, they can only give once. And Stripe has [rules for tips and donations](/articles/can-you-use-stripe-to-accept-donations/), with extra limits in seven places, including Australia and Japan. Check those first.

## 3. A page on Ko-fi, Buy Me a Coffee or Liberapay

**Who it suits:** creators who want more than a payment. Your page can show who you are, and it still works if you have no website.

- **[Ko-fi](https://ko-fi.com)** is the cheapest of the three for one-off tips, once you change one setting. It also has memberships, a shop and commissions.
- **[Buy Me a Coffee](https://buymeacoffee.com)** is friendly and easy to start with. It has tips, memberships and a shop, for creators in 44 countries.
- **[Liberapay](https://liberapay.com)** is a French non-profit for donations that repeat. It says one-time donations "aren't properly supported yet".

**What it costs:** Ko-fi [takes 5% by default](https://help.ko-fi.com/hc/en-us/articles/25143210488477-What-is-Ko-fi-Standard), and 0% on one-off tips after you switch off Standard. Buy Me a Coffee takes 5%. Liberapay takes no cut. Payment processing comes on top at all three.

**What the donor sees:** the button opens your page, where they pick an amount and pay. With Stripe connected, a Ko-fi page can show Apple Pay, Google Pay and iDEAL | Wero.

How to set it up:

1. Create your page and add a photo and a short text.
2. Connect the account that gets the money. Ko-fi and Liberapay work with Stripe or PayPal, and Buy Me a Coffee works with Stripe. Buy Me a Coffee [keeps your page hidden](https://help.buymeacoffee.com/en/articles/10184401-how-to-set-up-your-buy-me-a-coffee-page) until you do this.
3. On Ko-fi, open **Settings > Payment** and decide if you want to keep Standard on.
4. Link a button on your site to your page.

Ko-fi and Buy Me a Coffee also have a widget that takes the payment on your own site. That is the fourth way. If you are between these two, read [Ko-fi vs Buy Me a Coffee](/articles/ko-fi-vs-buy-me-a-coffee/).

## 4. A widget on your own page

**Who it suits:** people who own a website and want supporters to stay there. You need a site that accepts a script.

**What the donor sees:** a floating button or a panel on your page. They pay there, without a trip to another site.

The three widgets below accept individuals:

| | Platform fee on one-off gifts | Payment methods in the widget | Good to know |
| --- | --- | --- | --- |
| [Ko-fi](https://help.ko-fi.com/hc/en-us/articles/360018381678-Ko-fi-tip-widget) | 0% with Standard off, else 5% | We saw cards and PayPal | Fewer methods than on the Ko-fi page |
| [Buy Me a Coffee](https://wordpress.org/plugins/buymeacoffee/) | 5% | We saw cards, and iDEAL \| Wero for a creator paid in euros | Has a WordPress plugin, like Ko-fi |
| QuietJar | 0%, plus an optional contribution of 2% by default | Cards, Apple Pay, Google Pay, and iDEAL \| Wero after a short request | Hides when your goal is met |

We opened the Ko-fi and Buy Me a Coffee widgets on 23 December 2026, on a few sites and in one desktop browser. You may see other methods.

**What it costs:** the platform fee in the table, plus processing. With QuietJar, €5 on a standard European card leaves €4.57. If you set the contribution to 0%, it leaves €4.67. See [pricing](/pricing/).

How to set up a widget:

1. Create an account and add your payout details.
2. Choose the text, the color and the amounts.
3. Copy the snippet and paste it into your site. A floating button goes just before `</body>`.
4. Open your site on a phone and go through the steps up to the payment.

For QuietJar, the snippet looks like this:

```html
<script>
  window.QuietJar = { site: "qj_your_site_id" };
</script>
<script src="https://quietjar.com/js/latest/quietjar.js" async></script>
```

QuietJar has no memberships and no shop, and donors cannot pay with PayPal. If you need one of those, Ko-fi is the better choice. Do you collect money for a charity? Then look at tools with donor records, such as Donorbox or Zeffy, in our list of [donation widgets](/articles/best-donation-widgets-for-your-website/).

## Where should you put the button?

Put it where people have just got something from you. They understand then why they would give.

- **At the end of an article or a guide.** The reader has just used your work.
- **Next to a download or a result.** This fits free tools.
- **On your about page.** People who read it want to know who you are.
- **In a corner of every page,** if the button is small and does not cover the text.

Do not rely on the footer alone, because some visitors never scroll that far. Say what the money pays for, right beside the button. "Help pay this month's hosting" tells people more than "Donate".

One button is enough to start. With three in a row, the visitor has to choose a company before choosing to give.

## When should you show it?

Show it when you have a cost to cover, and take it away when the cost is covered. A button that is always there becomes part of the wallpaper. A goal with an end gives people a reason to give today.

Any of the four ways can do this. Write the amount and the reason next to your button, and remove both when you have enough. It is manual work, but it costs nothing.

QuietJar does it for you. The button shows how far along the goal is, [disappears when the goal is met](/articles/donate-button-that-disappears-when-goal-is-met/), and comes back on the first of the month if the goal is monthly.

Here is one example. TCG Pocket Collection Tracker set a €50 goal for its September 2026 hosting and raised €97 in 12 hours. Its always-on Buy Me a Coffee button had averaged about €30 a month. Marcel, a QuietJar board member, runs that site, and one site proves nothing about others.

An always-on button is still the better choice if donations are your income and there is no fixed cost to name.

To pick an amount, see [how to cover your hosting bill with a monthly goal](/articles/cover-your-hosting-bill-with-a-monthly-goal/). If you want the bar, see [how to add a donation goal to your website](/articles/how-to-add-a-donation-goal-progress-bar-to-your-website/).

## How do you add it to your site builder?

A normal button with a link works on nearly every builder. A form or a widget needs a place for custom code, and some plans do not offer that.

| Your site | How to add the button |
| --- | --- |
| Squarespace | A button block with your link. JavaScript in a [code block](https://support.squarespace.com/hc/en-us/articles/206543167-Add-custom-code-to-a-page-with-code-blocks) needs the Core, Plus or Advanced plan. See the [Squarespace steps for PayPal](/articles/paypal-donate-button/#how-do-you-add-a-paypal-donate-button-to-squarespace) |
| Wix | A normal button with your link. Wix shows pasted code [in an iframe](https://support.wix.com/en/article/wix-editor-embedding-a-site-or-a-widget), a small page inside your page, so test a widget first |
| WordPress.com | A button block with your link. Scripts and forms need [a paid plan with hosting features on](https://wordpress.com/support/wordpress-editor/blocks/custom-html-block/) |
| WordPress on your own hosting | A button block, a Custom HTML block or a plugin. Ko-fi and Buy Me a Coffee both have one |
| Astro | One command or two script tags, see [our Astro guide](/articles/add-a-donation-button-to-astro/) |
| Hugo | A partial in your base template, see [our Hugo guide](/articles/add-a-donation-button-to-hugo/) |
| Docusaurus, VitePress, Starlight | A few lines of config, see [our docs site guide](/articles/add-a-support-button-to-your-docs-site/) |
| A GitHub repository | A Sponsor button, see [our FUNDING.yml guide](/articles/funding-yml-explained/) |

## What should you check before you share it?

Open the page on your phone, in a private window, and tap the button yourself. Then look at four things:

- **The name.** Will a stranger recognize who gets the money? This is [how supporters can check a Ko-fi or Buy Me a Coffee page](/articles/is-ko-fi-safe-is-buy-me-a-coffee-legit/).
- **The currency and the amounts.** Is there a small option, such as €3 or €5?
- **The reason.** Does the page say what the money is for?
- **The payment.** Ask a friend to give a small amount, and check that it arrives.

Small gifts lose the most to fixed fees, so a suggestion of €5 works out better than €2. We did the math for nine platforms in [what each platform takes from a €5 donation](/articles/what-each-platform-takes-from-a-5-euro-donation/).

## Your next step

Pick one way and put the button on one page today. If you are not sure, start with a link, because you can replace it later without changing anything else.

If you have a real cost to cover and want the button to stop asking afterwards, [add QuietJar to your site](/).
