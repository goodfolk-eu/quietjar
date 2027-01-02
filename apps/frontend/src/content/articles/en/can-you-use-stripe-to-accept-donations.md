---
title: "Stripe donations: rules, fees and whether a link is legit"
description: Yes, Stripe allows donations and tips, and donate.stripe.com is its real address. See who can use it, what it costs, how to set it up and how to check a link.
publishedDate: 2026-11-16
updatedDate: 2026-12-28
pillar: audience
readNext:
  - paypal-donate-button
  - is-ko-fi-safe-is-buy-me-a-coffee-legit
  - best-donation-widgets-for-your-website
draft: false
faq:
  - question: Can I use Stripe for personal use?
    answer: No. Stripe's agreement says you may not use it "for personal, family, or household purposes". You can use it as an individual who runs an activity, such as a blog, a podcast or an open source project, and sign up as a sole proprietor without a separate company.
  - question: Is a donate.stripe.com link legit?
    answer: The address is. Stripe's documentation says donation links use the donate.stripe.com hostname. That only proves the payment page is Stripe's. Anyone with an active Stripe account can make such a link, so check who shared it and which name is on the page before you pay.
  - question: Can I accept donations with Stripe without a registered charity?
    answer: Stripe's general rule does not ask for a registered charity. It asks for a specific charitable purpose that you commit to. Some countries are stricter, and you must follow local law on donations to unregistered groups. If people pay you for your work, call it a tip.
  - question: How much does Stripe charge for donations?
    answer: Stripe charges its normal processing fee. In the Netherlands that is 1.5% + €0.25 for a standard European card, and in the United States 2.9% + $0.30 for a domestic card. Registered nonprofits in some countries can apply for a lower rate.
  - question: Can I set up monthly donations with Stripe?
    answer: Yes, with a fixed amount. You create a recurring product and a payment link for it. A link where donors choose their own amount works for one-time payments only.
  - question: Can donors cover the Stripe fee?
    answer: Stripe has an option for this, but in December 2026 it is a private preview for eligible US nonprofits, for one-time donations only. Everyone else can suggest a slightly higher amount instead.
---

Yes, you can accept donations with Stripe, if they are for a specific charitable purpose that you commit to. If people pay you for your work, such as articles, videos or free software, Stripe calls that a tip, and that is allowed too. What Stripe does not support is sending money between people for personal reasons.

The quickest setup is a Stripe Payment Link, which needs no code. Some countries have stricter rules, so check those first.

**Did someone send you a donate.stripe.com link?** That address really belongs to Stripe, but it does not prove who gets the money. Here is [how to check the link before you pay](#is-a-donatestripecom-link-legit).

We checked every rule and fee here on Stripe's own pages on 28 December 2026. This is a summary and not legal advice.

## Can you accept donations with Stripe in your situation?

| Your situation | Does Stripe allow it? | What to do |
| --- | --- | --- |
| Tips for your blog, podcast, videos or software | Yes, as tips for content or a service | Say what people pay for |
| A registered charity | Mostly yes, with approval and country limits | Check your country, then contact Stripe |
| A charitable project without a registered charity | Depends on your country and purpose | Ask Stripe before you launch |
| Money for your own rent, bills or a holiday | We would not use Stripe for this | See [personal fundraising](#can-you-use-stripe-for-personal-fundraising) |
| Collecting donations for somebody else | No, not in your own account | Let them open their own account |
| Money between friends or family | No | Use a bank transfer |

The last two rows come straight from Stripe's rules. The others are our reading of them, and Stripe decides for each account.

## What are Stripe's rules for tips and donations?

Stripe has one short page with the [requirements for accepting tips or donations](https://support.stripe.com/questions/requirements-for-accepting-tips-or-donations). It makes three distinctions:

- **A tip** must be given "for goods or services that have been provided (e.g. content)".
- **A donation** must be "tied to a specific charitable purpose that you're committing to accomplish". You have to spend the money on the purpose you described to the donor.
- **A personal transfer** is not supported. Stripe's example is "sending money between friends".

You also may not accept donations on behalf of someone else. And you have to follow local laws, including rules on donations to groups that are not registered.

### Do you need approval from Stripe first?

Not for tips on your own work. Stripe's [FAQ on restricted businesses](https://support.stripe.com/questions/prohibited-and-restricted-businesses-list-faqs) says that someone who creates content and is paid directly, "for example, on my own website", does not need pre-approval. Stripe can still monitor your account.

One exception is iDEAL | Wero. Stripe has [extra limits](https://docs.stripe.com/payments/ideal) on it for donation-based crowdfunding and for creator businesses, so check those if you want Dutch supporters to pay that way.

Fundraising is different. It is on Stripe's [restricted list](https://stripe.com/gb/legal/restricted-businesses), which covers charities, nonprofits, political organizations and crowdfunding platforms. Restricted means that Stripe checks you first and may say no.

## Which countries limit Stripe donations?

Stripe's requirements page names seven places with extra limits:

| Country | Stripe's rule |
| --- | --- |
| Australia | No donations that are not linked to specific goods or services |
| Hong Kong | No donations |
| India | No charities, and no donations to them |
| Indonesia | Only for community organizations or social welfare institutions |
| Japan | No donations to individuals, and other donations need a gift agreement |
| Singapore | Only for government-registered charities or registered religious organizations |
| Thailand | No donations |

### What about charities in Europe?

Here Stripe's pages do not agree with each other. The restricted list says organizations that raise money for a charitable purpose are supported in Australia, Canada, the United Kingdom and the United States, and "prohibited in all other countries".

Yet Stripe's [charity pricing page](https://support.stripe.com/questions/nonprofit-pricing-program) offers a discount to charities in 18 European countries, including the Netherlands, Germany and France. Its FAQ says "most registered charities may use Stripe to fundraise".

We cannot tell you which page wins. If you are a charity outside those four countries, ask Stripe support and keep the answer in writing.

## Can you use Stripe for personal use?

No, not for private money matters. The [Stripe Services Agreement](https://stripe.com/legal/ssa), last modified on 28 September 2026, says you must not use Stripe "for personal, family, or household purposes".

You can use it as an individual, though. You do not need a company. Stripe lets you sign up as a [sole proprietorship](https://support.stripe.com/questions/selling-on-stripe-without-a-separate-business-entity) if you work alone and have no separate business. In Stripe's eyes you are then a business, even when your business is a blog.

### Can you use Stripe for personal fundraising?

We would not put a personal fundraiser on your own Stripe account. Think of medical bills, rent or a family emergency. Nobody gets a good or service in return, so it is not a tip, and it can look like the personal transfers Stripe does not support.

A crowdfunding platform that accepts personal causes fits better. Stripe says fundraisers on an approved crowdfunding platform need no extra approval. Read that platform's own rules before you start.

## How do you set up a Stripe donation link?

You make a Payment Link in the Stripe Dashboard. These are the steps from Stripe's [donation guide](https://support.stripe.com/questions/how-to-accept-donations-through-stripe):

1. Log in to the Stripe Dashboard and create a new payment link.
2. Under **Select type**, choose **Customers choose what to pay**.
3. Add a title and a description. Say exactly what the money is for.
4. Set a suggested amount, a minimum and a maximum if you want them.
5. Under **Advanced options**, change the button from "pay" to "donate" if you collect donations.
6. Click **Create link**, then copy the link or download a QR code.

We did not create a live link for this article, so the labels in your Dashboard may differ a little.

### How do you add a donate button to your website?

Link any button on your site to your payment link. Stripe can also make an embeddable [buy button](https://docs.stripe.com/payment-links/buy-button), which you paste into your page as a snippet. In both cases the payment happens on a page hosted by Stripe.

### How do you accept monthly donations?

Choose **Products or subscriptions** in step 2 instead, and add a recurring product with a fixed price. Stripe says the option where donors choose the amount "[currently doesn't support recurring payments or recurring donations](https://docs.stripe.com/payment-links/create)". If you want to offer €3, €5 and €10 a month, make a price for each.

## How much does Stripe charge for donations?

Stripe charges its normal processing fee, without a monthly cost for standard payments. The fee depends on your country and on how people pay.

| Donation | Netherlands, standard European card | United States, domestic card |
| --- | --- | --- |
| Fee | 1.5% + €0.25 | 2.9% + $0.30 |
| 5 | You keep €4.67 | You keep $4.55 |
| 10 | You keep €9.60 | You keep $9.41 |
| 100 | You keep €98.25 | You keep $96.80 |

Sources: Stripe's prices for [the Netherlands](https://stripe.com/en-nl/pricing) and [the United States](https://stripe.com/us/pricing). The fixed part hurts most on small amounts. We worked that out for nine platforms in [what each platform takes from a €5 donation](/articles/what-each-platform-takes-from-a-5-euro-donation/).

### Is there a discount for nonprofits?

Yes, for registered nonprofits in [selected countries](https://support.stripe.com/questions/nonprofit-pricing-program). At least 80% of your Stripe volume must come from tax-deductible donations. Ticket sales, membership fees and tuition do not count.

You do not get the lower rate automatically. Open your Stripe account first, then apply through the contact form on that page. Stripe asks for:

- your account ID and the email address of the account
- a statement that over 80% of your volume is tax-deductible donations
- your tax registration details and proof of your nonprofit status

Stripe does not publish the rate on that page, so ask for it when you apply.

### Can donors cover the Stripe fee?

Only some US nonprofits can offer this today. Stripe is testing [an option that lets donors add the card fee](https://docs.stripe.com/payments/checkout/fee-coverage) to a one-time donation. It is a private preview, so you have to request access, and it does not work for monthly gifts.

Everyone else can set a slightly higher suggested amount. On a standard European card in the Netherlands, a €5.35 donation leaves you with €5.02.

## Is a donate.stripe.com link legit?

The address is real. Stripe's [documentation](https://docs.stripe.com/api/payment-link/object) says that payment links set up for donations use `donate.stripe.com`, and other links use `buy.stripe.com` or `book.stripe.com`.

That tells you the payment page belongs to Stripe. It does not tell you who gets the money, because many people and organizations can create a link like this. Before you donate:

- **Read the address.** It should start with exactly `https://donate.stripe.com/` or `https://buy.stripe.com/`.
- **Start from the source.** Open the charity's or creator's own website and use the link there.
- **Check the name on the page.** It should match who you want to support.

The same checks work on other platforms, see [is Ko-fi safe, and is Buy Me a Coffee legit](/articles/is-ko-fi-safe-is-buy-me-a-coffee-legit/).

### What if you already paid?

Contact the organization first, also to stop a monthly donation. Stripe says it [cannot refund you or cancel a subscription](https://support.stripe.com/questions/faq-for-customers-of-businesses-using-stripe) on its behalf. If you get no answer or suspect fraud, go to your bank.

Do you see "STRIPE" on your bank statement and not know why? Stripe's [charge lookup](https://support.stripe.com/charge-lookup) can tell you which business charged you.

## Why does Stripe flag some donation links?

Because "support me" can mean several things that Stripe treats differently. It can be a tip for your work, a donation to a cause, a crowdfunding campaign or a personal transfer.

One example comes from the [Ghost forum](https://forum.ghost.org/t/buy-me-a-coffee-or-donate-model/11171) in 2023. A site owner added a Stripe donation link and wrote that Stripe threatened to close the account, because it saw the site as crowdfunding. Emails and a call with support did not clear it up for them. That is one person's account, and we do not know how often it happens.

You can lower the risk:

- **Use the right word.** If people pay for your work, call it a tip or support, and not a donation.
- **Say what it is for.** "Support the free weekly newsletter" is clearer than "Donate".
- **Match your account.** Your business description in Stripe should say the same as your website.
- **Ask first if you doubt.** Stripe support can look at your case before the first payment comes in.

## Should you use Stripe directly or a platform?

Use Stripe directly if you want a simple link and the lowest cost. Use a platform if you want a widget, memberships or a goal without building them yourself.

| | Stripe Payment Link | Your own checkout on Stripe | A platform |
| --- | --- | --- | --- |
| Setup | No code | Code and a server | Paste a button or snippet |
| Where people pay | Page hosted by Stripe | On your site | On your site or the platform's page |
| Platform fee | None | None | Depends on the platform |
| Upkeep | Low | Yours | Low |

A platform does not take you outside the rules. Platforms that use Stripe have to follow them, and so do you. Tips for your work are fine there, personal transfers are not.

- **[Ko-fi](https://ko-fi.com)** pays straight into your own Stripe or PayPal account and has memberships, a shop and commissions.
- **[Buy Me a Coffee](https://buymeacoffee.com)** puts tips, memberships and a shop in one package. We put both side by side in [Ko-fi vs Buy Me a Coffee](/articles/ko-fi-vs-buy-me-a-coffee/).
- **QuietJar** is ours, and it does one thing. You set a goal for a real cost, supporters pay on your page, and the button [steps aside once the goal is met](/articles/donate-button-that-disappears-when-goal-is-met/). There is [no platform fee](/pricing/), only Stripe's processing and an optional contribution you choose. It has no memberships or shop, and it is built for websites, not for charity campaigns.

For more options, see [the best donation widgets for your website](/articles/best-donation-widgets-for-your-website/). Developers who want to build their own can read [our open source code](https://codefloe.com/Goodfolk.eu/quietjar) for a working example.

Do your supporters prefer PayPal? Then see how to [set up a PayPal donate button](/articles/paypal-donate-button/). To compare Stripe with PayPal, Ko-fi and a widget, read [how to add a donate button to your website](/articles/how-to-add-a-donate-button-to-your-website/).

## The short version

Stripe allows tips for your work and donations for a specific charitable purpose. It does not allow personal transfers, and several countries have extra limits.

If tips for your own site are what you need, start with a Payment Link and describe clearly what people pay for. If you would rather have a button with a goal on your own page, see [how QuietJar works](/features/).
