---
name: load-context
description: Load this at the start of any AI session on this project. It's the shared grounding for what the product is, who it's for, and how we talk about it. Deeper reference files live in context/ and load on demand.
---

## What it is

An embeddable donation widget built around **goals that end**. The owner sets a goal for a real cost (this month's hosting, the next release), the button appears on their own site, supporters cover it, and the button disappears until the next goal. The widget *is* the product. It does not exist to advertise a hosted page. A supporter gives in a couple of taps, right on the page.

## The core argument (lead with this everywhere)

A support button that is always there turns into wallpaper. Visitors learn to scroll past it, and nobody feels their euro matters. A goal with a finish line changes that: the ask is concrete, it only shows up when there is a real need, and it goes quiet once the need is covered. People act when they can see the gap closing.

**Proof:** TCG Pocket Collection Tracker (tcgpocketcollectiontracker.com) set a €50 goal to cover its September 2026 hosting. It raised €97 in 12 hours, and then the button disappeared until October. The same site's Buy Me a Coffee button averaged €30 a month. Use this case study, with the site named, wherever a number is needed.

## Who it's for

Open source project developers and non-technical website owners who monetise an audience, such as creators, writers and musicians. They own their own site and want support to happen *on it*. The product is positioned as **quiet infrastructure**: understated, well-crafted and trustworthy. Avoid charity metaphors and coffee-cup or tip-jar cutesiness.

## What makes it different

- **Goals that end.** This is the main wedge. A goal is monthly or one-off and has a progress bar. When supporters meet the goal, the button hides by default and comes back when the next period starts. Visitors see the ask when it is real, so they do not learn to ignore it. Competitors have goal bars, but their button stays up after supporters meet the goal.
- **Checkout that belongs on your site.** Two taps with Apple Pay, Google Pay, cards, iDEAL and Bancontact, and a checkout that does not shift or stall. Ko-fi and Buy Me a Coffee also take payment on the page, so do not claim they redirect. The difference is quality: speed, design matching and, against Ko-fi's widget, wallets and local methods. Keep the hosted page and the widget apart when you write about payment methods, see `references/competitors.md`.
- **Polite by design.** Once someone has donated, the widget suppresses repeat prompts for a while (in the visitor's browser via localStorage; Safari clears it after 7 days without a site visit). It thanks supporters instead of nagging them. Together with goals that end, this is one story: quiet when funded, quiet after giving.
- **Open source.** The widget, dashboard and API are public under the AGPL-3.0 at https://codefloe.com/Goodfolk.eu/quietjar. It proves trust and craft, and it works best with maintainers. It supports the main message and does not lead.
- **Engineered like a real payments SDK.** Fast, part of the site rather than a clunky bolt-on. This craft is the hardest thing for incumbents to copy.

## Pricing

**0% platform fee.** No monthly fee, no plans, no minimum. The creator pays Stripe's payment processing costs, which come off each donation and vary by payment method, so the net amount can differ per donation. On top of that, the creator chooses an **optional contribution** to QuietJar: any whole percentage from 0 to 100, **2% by default**. 0% is a normal, fully supported choice; never guilt or nag about it. QuietJar is run by the Goodfolk foundation, a non-profit, and is funded by these contributions. The supporter is never surcharged.

Payouts are automatic. Creators get their own full Stripe Dashboard account, and Stripe pays the balance out daily by default; the creator can change the schedule there. There is no payout minimum.

## Positioning vs. incumbents

Buy Me a Coffee and Ko-fi are hosted profile pages with an on-page widget attached. Their widgets take payment on the page, but Ko-fi's widget takes fewer methods than its hosted page (no wallets, no iDEAL seen), and the button asks all the time. Buy Me a Coffee does show iDEAL for creators who charge in euros. Both have goals, but a goal there is only a bar on the profile and does not decide when the button shows up. Fundraise Up and Givebutter build strong donation widgets, and they only serve US nonprofits. This product joins those two halves: **excellent embed engineering, available to anyone who owns a site.**

## EU dimension (secondary message)

The product is EU-domiciled and built on European rails and hosting (EU payments, EU data, no cookie banner). This is a real structural advantage, but marketing **deliberately deprioritises** it: the goals argument leads and the EU story supports. There are open VAT/tax questions (gift vs. taxable supply) that need formal advice before launch.

## Who is behind it

QuietJar is a product of Goodfolk (goodfolk.eu), a non-profit foundation in Amsterdam. The board is Marcel Panse and Sander Nagtegaal. Name them as the board, without titles.

Naming rules:

- Write "the Goodfolk foundation", with a lowercase f. In running copy, "Goodfolk, a non-profit foundation" is fine.
- Do not write "Stichting Goodfolk" or "GoodFolk", and do not call Goodfolk a BV, a company or a studio.
- In legal documents, write "the Goodfolk foundation, a foundation established under Dutch law". Leave "non-profit" out there, and make no claim about a tax status.
- Goodfolk has no investors, raises or funding rounds. Do not use startup framing for it.

The foundation is still being established. Until it exists, Centrical B.V. and Foobar B.V. operate QuietJar on its behalf. Write those two names exactly like that. Their addresses stay unpublished everywhere, including code comments and commit messages.

The two companies appear in one place on the site: a notice block above the imprint, the terms, the privacy policy and the data processing addendum. The document texts name only the foundation. The notice text is `legal.interimNotice` in `apps/frontend/src/i18n/en/legal.json`, and each of those four documents switches it on with `interimNotice: true` in its frontmatter. When the foundation exists, removing those four flags is the whole clean-up.

## Naming

Quietjar.com

## Voice & tone

- **Quiet confidence, not hype.** No exclamation marks, no spectacle.
- **Benefit-led, plain language** for a non-technical audience: say what it does *for them*, not how it works underneath.
- **Short lines, lots of breathing room.** The copy should feel as clean and unfussy as the product.
- **Lead with goals that end.** If anything has to be cut, keep the "ask when it matters, then go quiet" message and the case study.
- **Never say competitors redirect.** Ko-fi and Buy Me a Coffee both have on-page widgets.

These are the product-specific rules. The general house style (rhythm, banned words, formatting, numbers, how to reference competitors) is in `context/writing.md`. Load it for any writing task.

## Status

Live. Content and search are documented in `docs/marketing/content-plan.md` (pillars, clusters, channels) and `docs/marketing/article-ideas.md`. The logo is final and out of scope for any advice.

## Reference files (load on demand)

Read the file that matches the task. Each one assumes you have read this page and does not repeat it.

- `references/competitors.md`: fees, features, and posture of every tool a visitor might compare us to. Load for compare pages, objection handling, pricing copy.
- `references/audience.md`: three personas, the wedge decision, where each group lives online. Load for any page or post aimed at a specific reader.
- `references/positioning.md`: positioning statement, category name, three pillars, persona-specific leads, objections. Load for homepage, developer page, and any pitch.
- `references/writing.md`: house writing style: rhythm, banned words, formatting, numbers, competitive references. Load for every writing task.
- `references/brand.md`: values, personality, vocabulary rules, visual behaviour. Load for copywriting and design review.
- `references/market.md`: TAM, SAM, SOM with sourced anchors and stated assumptions. Internal only, never for the website.
- `references/open-decisions.md`: the unresolved questions that block copy. Check before writing anything with a number in it.
