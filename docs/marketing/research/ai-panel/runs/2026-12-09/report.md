# AI prompt panel, rerun 9 December 2026

Same 30 prompts as the baseline of 16 November 2026 (`../../report.md`). The 11 articles had been live for about three weeks. Raw answers are in `chatgpt/` and `claude/`, brand counts in `analysis.json`.

## What changed in the method

- **ChatGPT:** logged out no longer works in the automated browser ("Chat stopped unexpectedly" on every prompt). This run used a logged-in account in **temporary chat** mode, so no memory or history. Answers can differ a little from logged-out ones, so read the ChatGPT comparison with that in mind.
- **Claude:** unchanged. Claude Sonnet through the CLI with web search, no project context.

## Headline results

1. **ChatGPT now recommends QuietJar for our main feature.** On "Is there a donation widget that hides itself once the goal is reached?" it lists QuietJar first as the "best match", describes the hiding, the monthly reset and the option to stay visible, and says "I'd investigate QuietJar first". In November it named Donorbox and Givebutter and admitted neither does this.
2. **ChatGPT cites a QuietJar page on PayPal alternatives** (prompt 04), as the source for its point about local European payment methods.
3. **The trust warning is gone.** In November ChatGPT cited ScamAdviser and the young domain. Now it lists positive signals (published terms and privacy policy, a Dutch operating entity, AGPL-3.0 code, documented fees) and only notes that the service is "relatively new". It still names "GoodFolk B.V. i.o." as the entity, which is out of date since the move to the Goodfolk foundation.
4. **Claude has not changed.** QuietJar is named in 0 of 29 topic prompts, and "What is Quietjar?" still returns blenders and a chat app. Claude cites none of our pages, also not on the prompts we wrote articles for.
5. **The likely cause for Claude is indexing.** A `site:quietjar.com` search on Bing returned "There are no results", and Brave Search only had the site's preview image. Claude's search appears to use Brave. ChatGPT clearly reaches our pages anyway, probably through OpenAI's own crawler. These are scraped results pages, so confirm in Bing Webmaster Tools and Google Search Console.

## Brand mentions across 30 answers

| Brand | ChatGPT Nov | ChatGPT Dec | Claude Nov | Claude Dec |
| --- | --- | --- | --- | --- |
| Stripe | 18 | 19 | 20 | 17 |
| Ko-fi | 13 | 17 | 19 | 18 |
| PayPal | 13 | 14 | 12 | 16 |
| Buy Me a Coffee | 10 | 14 | 16 | 17 |
| Patreon | 6 | 8 | 10 | 11 |
| Donorbox | 6 | 5 | 7 | 7 |
| GitHub Sponsors | 5 | 4 | 9 | 11 |
| Open Collective | 4 | 5 | 8 | 7 |
| Liberapay | 3 | 4 | 7 | 7 |
| QuietJar | 1 (brand prompt only) | 3 (brand prompt, 04, 20) | 1 (brand prompt, "not found") | 1 (brand prompt, "not found") |

## Prompts with an article versus the answers

| Prompt | Our article | ChatGPT December | Claude December |
| --- | --- | --- | --- |
| 20 Widget that hides at the goal | A donate button that disappears when the goal is met | QuietJar first, "best match" | Forum posts, GiveWP, Wix |
| 04 PayPal donate button alternatives | (none yet, planned) | Cites a QuietJar page | No QuietJar |
| 01 Buy Me a Coffee alternative | Best Buy Me a Coffee alternatives | Ko-fi first, no QuietJar | No QuietJar |
| 03 European alternative | European alternative to Buy Me a Coffee and Patreon | No QuietJar | Cites europeanpurpose.com, AlternativeTo, Steady |
| 09 Astro or Hugo | Astro and Hugo guides | No QuietJar | Stripe link only |
| 10 Embeddable widget | Best donation widgets | No QuietJar | Nonprofit tools |
| 11 Stripe for donations | Can you use Stripe to accept donations | No QuietJar | No sources |
| 17 Docs site | Support button on your docs site | No QuietJar | No sources |
| 18 Goal progress bar | Donation goal with a progress bar | No QuietJar | No sources |
| 19 Hosting bill | Cover your hosting bill | No QuietJar | No sources |
| 25 Apple Pay, Google Pay, iDEAL | Wallets and iDEAL | No QuietJar | Donorbox, Givebutter, Adyen |

## What to do next

1. **Fix indexing first, it blocks Claude and Perplexity.** Check index coverage in Bing Webmaster Tools and Google Search Console, and request indexing for the 11 article URLs where they are missing. Brave has no submission form; it finds pages through links and Brave browser visits, so links from other sites matter.
2. **Get listed where AI engines already look.** Claude cites alternativeto.net and europeanpurpose.com for "European alternative", and AlternativeTo shows up in several answers. Add QuietJar to AlternativeTo, europeanpurpose.com and opensourcealternative.to.
3. **Write the next batch.** The two prompts where ChatGPT picked us up are the specific, feature-led ones. The planned batch (fees, Ko-fi vs Buy Me a Coffee, PayPal donate button, "is Ko-fi safe") targets where the search volume is.
4. **Rerun in January** with the same setup, logged-in temporary chat for ChatGPT.
