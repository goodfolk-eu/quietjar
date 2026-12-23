# Open decisions

Everything unresolved, in one place. Check this before writing anything with a number in it. When a decision lands, move it to the top as "Decided" with the date, and update the file that depends on it.

## Decided

- **Lead with goals that end (2026-09-25).** Goals that hide the button when met replace "no redirect" as the headline. Ko-fi and Buy Me a Coffee both have on-page widgets, so the redirect claim is out. First proof: TCG Pocket Collection Tracker, €50 goal for September 2026 hosting, €97 raised in 12 hours, against a €30 monthly average on Buy Me a Coffee. Approved for public use, site named.
- **0% platform fee with an optional contribution (2026-12-14).** No platform fee and no minimum. The creator pays Stripe's processing costs and chooses an optional contribution to QuietJar, 0% to 100%, 2% by default. Replaces the 5% fee with a €0.50 minimum (decided 2026-09-09), where QuietJar paid the processing costs. Creators get full Stripe Dashboard accounts, and existing accounts move over on the switch date.
- **Payout schedule (2026-12-14).** Automatic payouts on Stripe's default schedule, daily, which the creator can change in their Stripe Dashboard. No payout minimum. Replaces manual payouts from 50 EUR (decided 2026-09-23), which only existed because the platform paid a fee per payout.
- **Ko-fi fees confirmed (2026-12-23).** Gold is $12 per month for new users, monthly only. The 5% on one-off tips is on by default (Ko-fi Standard) and can be switched off for free. Sources in competitors.md.

## Blocking the redesign copy

1. **VAT treatment.** Gift or taxable supply. Formal advice required before launch and before any publisher outreach.

## Product questions that shape copy

- Is the hosted page (mentioned in the current FAQ) meant for creators who want a shareable link? If so, it needs a line in the positioning.
- Is the "powered by" link on by default, and can site owners remove it? This decides the weight of channel 4.
- Is a WordPress plugin or Ghost integration on the roadmap, and when? Without one the creator segment is mostly technical users.
- Is recurring support on the roadmap? It changes the market we are in and the competitors we face.

## Facts to verify before publishing

- Whether Buy Me a Coffee's floating widget supports Apple Pay and Google Pay, and in which cases its iDEAL is limited
- Whether Ko-fi or Buy Me a Coffee can hide their button when a goal is met, or reset goals monthly
- Fundraise Up and Donorbox EU payment method coverage
- Polar roadmap for donations or pay-what-you-want
- Any 2026 widget launches from Mollie or Payrequest

## Data we need from the first installs

Each of these replaces an assumption in market.md and a placeholder in positioning.md:

- Actual completion rate, per site
- Actual average support amount, with and without a goal
- Time to fund a goal, and raised per goal against the site's previous monthly average
- Actual payment method mix
- Measured load time and script size on a real page

## Team questions

- Who writes the craft notes? They need an engineer's voice.
- Which platform guide ships first? Depends on where the first installs land.
- Wordmark casing convention in prose. Currently lowercase on the site; this file set uses QuietJar.
