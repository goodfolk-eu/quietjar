# Competitors

Ko-fi, Buy Me a Coffee, Patreon, GitHub Sponsors, Open Collective, Liberapay, PayPal and Stripe fees checked on their own pages on 23 December 2026, Ko-fi, Buy Me a Coffee and Patreon fees again on 31 December 2026. The rest dates from the first week of September 2026. They change often. Verify before any number goes on the site. Competitor prices stay in their published currency.

## The map

Two axes: quality of the on-page experience, and who is allowed to use it. On top of the map, one feature nobody else has: a button that shows up for a goal and disappears once the goal is met. Every tool below either has no goals or shows a goal bar next to a button that is always on.

- High on-page quality, nonprofits only: Fundraise Up, Givebutter, Donorbox, Zeffy
- Low on-page quality, open to anyone: Buy Me a Coffee, Ko-fi, Liberapay, PayPal
- High on-page quality, developers only: Polar, Stripe direct
- High on-page quality, open to anyone: empty. That is our quadrant

The threat is not a direct competitor. It is Ko-fi or Buy Me a Coffee tying their widget to their goals (hide when met, monthly reset), adding wallets, or Stripe making embedded checkout trivial for non-developers.

## Hosted creator tip platforms

### Buy Me a Coffee

- 5% platform fee on tips, memberships, and shop. No monthly plan. Processing on top: 2.9% + $0.30, +1.5% on cards from outside the US, +0.7% on subscriptions. Payouts cost 0.5% + $0.50 for US accounts and 1.25% + $0.50 elsewhere, per payout and not per tip, so quote amounts before payout fees (help.buymeacoffee.com article 8105744)
- A setting can pass the card fee on to supporters
- Cards, Apple Pay, Google Pay and Cash App (buymeacoffee.com/faq). The FAQ does not say whether that covers the widget
- iDEAL works for creators who charge in euros, although the help pages do not mention it. See "Hosted page versus website widget"
- Creators connect their own Stripe account, in 44 countries plus 5 on an older setup. No PayPal found
- Button links to the hosted page. The floating widget takes payment on the host site, in a Buy Me a Coffee panel (buymeacoffee.com and WordPress plugin docs, checked September 2026)
- Goals since July 2024: a target and progress bar on the profile page. The button stays up whether the goal is met or not
- Strength: friendly brand, strong casual conversion, huge installed base on blogs and READMEs
- Gap: the button always asks, and we have not seen Bancontact. The coffee metaphor does not fit every site, although creators can change the word

### Ko-fi

- Two free modes. Ko-fi Standard is the default for every new creator and charges 5% on everything, one-off tips included. Ko-fi Free charges 0% on one-off tips and 5% on monthly tips, memberships, shop and commissions. Creators switch in Settings > Payment without a paid plan (help.ko-fi.com articles 360002506494 and 25143210488477)
- "Contributor" is the old name for Standard. It now only exists as an optional 5% toggle for Gold creators
- Ko-fi Gold is $12/month for new users, monthly only, and takes every service fee to 0% if the Contributor toggle is off. Existing subscribers keep their old price, which explains the $6 and $8 in older reviews (help.ko-fi.com article 360005506873)
- On the hosted page with Stripe connected: cards, Apple Pay, Google Pay, Link, iDEAL, Bancontact, EPS, Przelewy24 (help.ko-fi.com article 24482435253661). Wallets are for one-time payments only (article 360007522474)
- In the website widget: cards and PayPal. Apple Pay and Google Pay are "not currently possible" there (article 360018381678). See "Hosted page versus website widget"
- Ko-fi pays out instantly to the creator's own Stripe or PayPal
- Buttons, floating button with an on-page tip panel, and a WordPress plugin (help.ko-fi.com, checked September 2026)
- Goals: shown on the Ko-fi page and as a stream overlay for Twitch or YouTube. No goal bar for websites found in its help center. The creator starts a new goal by hand. The button stays up whether the goal is met or not
- Strength: fee-free one-off tips on the free plan, once Standard is switched off. Ko-fi self-reports over 1 million creators
- Gap: wallets and iDEAL need a connected Stripe account and are missing from the widget, English-only interface, a button that always asks

### Hosted page versus website widget

Checked on 23 December 2026 from the Netherlands, in a Chromium desktop browser. We stopped before paying. This browser cannot show Apple Pay and may not show Google Pay, so a missing wallet proves nothing.

| Creator, currency | Hosted page | Website widget |
|---|---|---|
| Buy Me a Coffee, luxpdf, EUR | iDEAL, card, Link | iDEAL, card (on luxpdf.com) |
| Buy Me a Coffee, saffronhaas and nickcardoso, EUR | iDEAL, card, Link | payment step not reached |
| Buy Me a Coffee, landrop, USD | card, Cash App Pay, Link | card, Cash App Pay, Link (on landrop.app) |
| Ko-fi, michalstefanak, EUR | card, iDEAL, Bancontact, Przelewy24, Link, PayPal | card, PayPal |
| Ko-fi, fabkit, EUR | card, Bancontact, EPS, Link, PayPal | card, PayPal |
| Ko-fi, pantaflex44, EUR | card, Bancontact, EPS, Link | card |
| Ko-fi, shannonturner, USD | card, Cash App Pay, Link, PayPal | card, PayPal |

- Ko-fi's floating button and tip panel load the same form: `ko-fi.com/<name>/?hidefeed=true&widget=true&embed=true`. We opened that form in its own tab for the payment step, not inside the frame on the creator's site
- "Pay with Card" in the Ko-fi form opens card fields in place. No new tab
- Marcel's experience is that iDEAL is limited in both widgets because they run in an iframe. That fits what we saw on Ko-fi. On Buy Me a Coffee, iDEAL did show inside the widget on luxpdf.com, but we did not complete a payment. Until someone finds the limit, use "limited in the widget" for Buy Me a Coffee in internal notes only

### Liberapay

- 0% platform fee, recurring only, nonprofit, EU-based, open source. Processing averaged 3% through Stripe and 5.1% through PayPal over the last year (liberapay.com/about/faq)
- Badge or link to a Liberapay profile. No embed
- Strength: trusted by European open source developers
- Gap: no one-off tips, dated UX

### Patreon (adjacent)

- Membership, not tipping. 10% for pages published after 4 August 2025, older plans differ. Processing for euro payouts is 3.4% + €0.35, and a bank payout costs €0.50 (support.patreon.com article 11111747095181). Over $2 billion paid to creators per year (Patreon via Variety, 2026)
- Owns the "support a creator" mental model. Not a direct competitor

## Nonprofit donation tech

### Fundraise Up

- 4% platform fee, no monthly fee, plus processing (Stripe 2.2% + $0.30 at the nonprofit rate)
- Fundraise Up states 92% of supporters choose to cover transaction costs (fundraiseup.com support pages)
- Best embed engineering in the category: on-page checkout, wallets, recurring, upsells. Their pitch is conversion, same as ours
- Nonprofits only, enterprise-leaning, US-centric

### Givebutter

- 0% platform fee when optional donor tips are on (default tip 15%). Flat 3% platform fee when tips are off. Processing 2.9% + 30¢ on cards, 1.9% + 30¢ on ACH (givebutter.com/pricing)
- Givebutter states more than 95% of donors cover fees when asked
- "Donation bubbles" sit on every page of a site. Closest thing to a persistent on-page widget among incumbents
- Nonprofits only, US processing only

### Donorbox

- Platform fee 1.75% to 3.95% depending on plan, processing 2.2% + $0.30 (donorbox.org)
- Embeddable forms, strong recurring giving
- Nonprofit focus, form-heavy, not built for €3 support

### Zeffy

- 0% platform and 0% processing for nonprofits, funded by voluntary donor contributions
- Relevant only as proof that "free to the recipient" is a strong hook

## Developer and open source funding

### GitHub Sponsors

- 0% fee for sponsors with a personal account, up to 6% for organizations. Tiers are in US dollars
- Both sides need a GitHub account. Monthly and one-time. The payment happens on GitHub, but a card, a button and the goal can be embedded on the maintainer's site (GitHub Docs, 31 December 2026)
- 103 supported regions, first payout 60 days after the first sponsorship, then monthly. One goal per account, for monthly support (GitHub Docs and Sponsors terms, 31 December 2026)
- Default choice for maintainers. FUNDING.yml makes it a one-line setup

### Open Collective

- Platform is free for collectives. Fiscal hosts charge a host fee, typically 4% to 10% (documentation.opencollective.com). Open Source Europe charges 8%, Open Source Collective 10%. Supporters see an optional platform tip, 15% by default
- New organization pricing from March 2026. Stewarded by OFi Consortium since October 2024
- For projects that manage money as a group, not for a solo creator's button

### Polar

- Merchant of record for developers selling software and digital goods. Handles VAT
- Starter plan 5% + $0.50 per transaction for organizations created on or after May 27, 2026. Previously 4% + $0.40 plus 0.5% on subscriptions, grandfathered for earlier accounts (polar.sh/blog/introducing-polar-plans)
- Paid plans lower the rate: Pro $20/month, Growth $100/month, Scale $400/month. International cards add 1.5%. Disputes cost $15
- Stockholm-based, Accel-backed, open source
- Not a tip button today, but donations are a short step from what it does. Watch it

### thanks.dev, IssueHunt, Tidelift

Niche. Not relevant to the goals wedge.

## DIY payment rails

### Stripe direct

- Dutch pricing: standard EEA cards 1.5% + €0.25, premium EEA cards 2.8% + €0.25, UK cards 2.5% + €0.25, international cards 3.15% + €0.25. iDEAL €0.29, Bancontact €0.35 and SEPA Direct Debit €0.35 flat. Currency conversion +2% (stripe.com/en-nl/pricing)
- Payment Links redirect to a Stripe-hosted page. Embedded Checkout and Elements stay on-page but need code
- This is our real price anchor. A technical creator can build a "good enough" on-page button for processing cost alone. QuietJar now costs the same processing, plus an optional contribution, so the contribution has to feel earned by what they cannot easily build: goals that hide the button when met, suppression, design matching, wallets and local methods pre-wired, zero upkeep

### PayPal donate button

- Redirects, dated, universal. In the Netherlands 3.40% + €0.35 on donations, +1.29% from the UK, +1.99% from outside the EEA and UK (paypal.com/nl/business/paypal-business-fees)

### Mollie, Payrequest, Tikkie

- EU payment links with strong local methods. No persistent on-site widget with tipping logic. Potential partners more than competitors

## Comparison table

| | Platform fee | Monthly | On-page checkout | Wallets | EU local methods | Goals | Button hides when goal is met | Steps back after giving | Who can use it | Open source |
|---|---|---|---|---|---|---|---|---|---|---|
| QuietJar | 0%, optional contribution (2% default) | none | yes | yes | yes | yes, monthly or one-off | yes, by default | yes, in the browser | anyone | yes, AGPL-3.0 |
| Buy Me a Coffee | 5% | none | yes, widget | listed, widget unconfirmed | iDEAL in euros | yes, on profile | no | no | anyone | no |
| Ko-fi | 5% tips by default, 0% on one-off tips with Standard off | Gold optional | yes, tip panel | hosted page only, with Stripe | hosted page, not seen in the widget | yes, profile and stream overlay | no | no | anyone | no |
| Liberapay | 0% | none | no | no | no | yes, on profile | no | n/a | anyone | yes |
| Fundraise Up | 4% | none | yes | yes | partial | yes | no | no | nonprofits | no |
| Givebutter | 0% (tips on) / 3% | none | partial | yes | no | yes | no | no | nonprofits | no |
| Donorbox | 1.75% to 3.95% | some plans | yes (forms) | yes | partial | yes | no | no | nonprofits | no |
| GitHub Sponsors | 0% | none | no | no | no | yes, on profile | no | n/a | GitHub users | no |
| Open Collective | 0% + host 4% to 10% | for orgs | no | no | partial | yes | no | no | projects | yes |
| Polar | 5% + $0.50 | optional | yes | yes | yes | no | no | no | developers | yes |
| Stripe direct | 0% | none | if you code it | yes | yes | if you code it | if you code it | no | anyone technical | n/a |

Processing fees apply on top for every row.

## How to write about them

Acknowledge the strength first, then ask the question that exposes the gap. Never trash-talk.

- Ko-fi: "One-time tips can be free of platform fees, and the shop is great. Its button asks every visitor, every day. What if it only asked while a real cost was open?"
- Goals, any incumbent: "Goal bars are everywhere. Does your button know when the goal is met?"
- Never write that Ko-fi or Buy Me a Coffee redirect to pay. Both have on-page widgets
- Buy Me a Coffee: "The friendliest brand in the space. Does a coffee cup fit your site?"
- Stripe direct: "You can build this yourself. How many weekends, and who maintains it?"
- GitHub Sponsors: "The right default for maintainers. How many of your users ever open the repo?"

## Verify before publishing

- Whether Buy Me a Coffee's website widget shows Apple Pay and Google Pay. Its FAQ lists them in general, not per surface. Check in Safari with a card in Apple Wallet
- Whether an iDEAL payment started in the Buy Me a Coffee widget completes, and whether Bancontact shows for Belgian supporters
- Whether Ko-fi's widget still leaves out wallets. Its help page says they are looking into it
- Whether Ko-fi or Buy Me a Coffee can hide their widget or button when a goal is met, or reset goals monthly. Not found in September 2026; recheck before every compare page change
- Fundraise Up and Donorbox EU payment method coverage
- Polar roadmap for donations or pay-what-you-want
- Any 2026 widget launches from Mollie or Payrequest
