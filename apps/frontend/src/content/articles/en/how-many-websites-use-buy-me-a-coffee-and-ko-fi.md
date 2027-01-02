---
title: How many websites use Buy Me a Coffee and Ko-fi buttons?
description: About 28,000 domains have a Buy Me a Coffee or Ko-fi button or link on their home page. Original research with the numbers, a chart and the method.
publishedDate: 2026-12-25
pillar: audience
readNext:
  - is-ko-fi-safe-is-buy-me-a-coffee-legit
  - ko-fi-vs-buy-me-a-coffee
  - how-much-does-a-donate-button-make
draft: false
faq:
  - question: How many websites use Buy Me a Coffee?
    answer: We estimate that about 14,000 domains link to Buy Me a Coffee from their home page, with a margin of roughly 12,000 to 16,000. In total, 41,095 domains link to it from at least one page in Common Crawl's data for October to December 2026.
  - question: How many websites use Ko-fi?
    answer: We estimate that about 14,000 domains link to Ko-fi from their home page, with a margin of roughly 12,000 to 16,000. In total, 46,306 domains link to it from at least one page in Common Crawl's data for October to December 2026.
  - question: Is Ko-fi or Buy Me a Coffee more popular on websites?
    answer: On home pages they are about equal. In our random sample, 155 home pages had Buy Me a Coffee and 152 had Ko-fi. HTTP Archive counts more than twice as many Ko-fi sites, but its detection rule misses about half of the Buy Me a Coffee buttons we found.
  - question: What kinds of websites have a donation button like this?
    answer: Software and online tools are the largest group, at about 27% of the home pages in our sample. Blogs and online magazines follow with 19%, then music and podcasts with 11%. Gaming sites, artists, authors and community sites each make up about 9%.
---

About 28,000 domains have a Buy Me a Coffee or Ko-fi button or link on their home page. The two are level: we estimate about 14,000 domains for each. Software and online tools are the largest group, followed by blogs.

These are estimates from public web crawls of October to December 2026. We found 82,542 domains that link to either service, then checked the home pages of 900 of them, picked at random.

## The numbers at a glance

| | Buy Me a Coffee | Ko-fi | Either |
| --- | --- | --- | --- |
| Domains that link to it from any crawled page | 41,095 | 46,306 | 82,542 |
| Home pages with a button or link, in a random sample of 900 | 155 | 152 | 304 |
| Estimated domains with it on the home page | 14,200 | 13,900 | 27,900 |
| Margin of that estimate (95%) | 12,300 to 16,400 | 12,000 to 16,100 | 25,400 to 30,500 |
| Popular sites where HTTP Archive detects it, November 2026 | 3,009 | 6,794 | Not published |

Sources: [Common Crawl's web graph](https://data.commoncrawl.org/projects/hyperlinkgraph/cc-main-2026-oct-nov-dec/index.html) for the first four rows and [HTTP Archive's technology report](https://httparchive.org/reports/techreport/tech?tech=Ko-fi) (desktop) for the last. Some domains use both services, so the columns do not add up.

A link is not always a button. Many of the 82,542 domains mention one of the services in an article, or link to someone else's page. That is why we use the home page figure as our answer.

## What kinds of sites have these buttons?

Software comes first. Apps, online tools and developer sites make up about a quarter of the 304 home pages in our sample, and blogs and online magazines almost a fifth.

<figure>
  <img src="/images/research/donation-button-site-kinds.svg" width="720" height="466" loading="lazy" alt="Bar chart of the kinds of sites with a Buy Me a Coffee or Ko-fi button. Software, apps and online tools 26.6%, blogs, guides and online magazines 19.1%, music, podcasts, radio and film 11.2%, gaming 9.2%, art, comics, photography and crafts 9.2%, authors and poets 8.9%, communities, causes and education 8.6%, businesses and services 4.6%, other or unclear 2.6%." />
  <figcaption>Share of 304 home pages with a Buy Me a Coffee or Ko-fi button or link. The table below has the same numbers.</figcaption>
</figure>

| Kind of site | Sites | Share | Margin (95%) | Buy Me a Coffee | Ko-fi |
| --- | --- | --- | --- | --- | --- |
| Software, apps and online tools | 81 | 26.6% | 22% to 32% | 52 | 30 |
| Blogs, guides and online magazines | 58 | 19.1% | 15% to 24% | 36 | 22 |
| Music, podcasts, radio and film | 34 | 11.2% | 8% to 15% | 23 | 13 |
| Gaming | 28 | 9.2% | 6% to 13% | 9 | 19 |
| Art, comics, photography and crafts | 28 | 9.2% | 6% to 13% | 5 | 23 |
| Authors and poets | 27 | 8.9% | 6% to 13% | 9 | 18 |
| Communities, causes and education | 26 | 8.6% | 6% to 12% | 11 | 15 |
| Businesses and services | 14 | 4.6% | 3% to 8% | 6 | 8 |
| Other or unclear | 8 | 2.6% | 1% to 5% | 4 | 4 |

Three sites in the sample had both buttons, so they count once under "Sites" and once for each service.

The two services attract different crowds. Of the 28 art and craft sites, 23 use Ko-fi. Software leans the other way, with 52 of 81 on Buy Me a Coffee. The groups are small, so read these as a direction and not as exact shares.

English dominates. Common Crawl marks 249 of the 304 home pages as English, 19 as German and 14 as Spanish.

## Is Ko-fi or Buy Me a Coffee used more?

On home pages, neither. We found 155 with Buy Me a Coffee and 152 with Ko-fi. Counting every page, Ko-fi is a little ahead, with 46,306 linking domains against 41,095.

You may see a much larger gap elsewhere. HTTP Archive's November 2026 crawl detects Ko-fi on 6,794 desktop sites and Buy Me a Coffee on 3,009. Part of that gap comes from how it looks for them.

Its [detection rule for Buy Me a Coffee](https://github.com/HTTPArchive/wappalyzer/blob/main/src/technologies/b.json) needs a link to `www.buymeacoffee.com` that opens in a new tab, or the widget script. A link to plain `buymeacoffee.com` does not count. In our sample, 74 home pages had the plain link and 51 had the `www` one.

We applied both rules to the pages in our sample. They matched 79 of the 155 Buy Me a Coffee pages (51%) and 108 of the 152 Ko-fi pages (71%). So HTTP Archive's figures are a lower limit for both, and lower for Buy Me a Coffee.

The same caution applies to trends. HTTP Archive's Ko-fi count rose from 5,195 in November 2025 to 6,794 in November 2026, and its Buy Me a Coffee count fell from 3,835 to 3,009. We cannot tell whether sites removed the button or changed to a link the rule misses.

## How common are they on popular sites?

Rare. HTTP Archive tested 5,378,964 popular sites on desktop in November 2026. It detected Ko-fi on about 1 in 790 of them, and Buy Me a Coffee on about 1 in 1,790.

| Popularity | Sites tested | Buy Me a Coffee | Ko-fi |
| --- | --- | --- | --- |
| Top 1,000 | 587 | 0 | 0 |
| Top 10,000 | 5,971 | 0 | 4 |
| Top 100,000 | 59,631 | 23 | 72 |
| Top 1 million | 628,022 | 283 | 813 |
| All tested sites | 5,378,964 | 3,009 | 6,794 |

Each row includes the ones above it. "Sites tested" is lower than the name of the group because not every popular site has enough desktop visitors to be included.

HTTP Archive also splits its numbers by where visitors are. This is about the audience, not the owner, and one site can count in several countries.

| Visitors from | Buy Me a Coffee | Ko-fi |
| --- | --- | --- |
| United States | 1,124 | 2,735 |
| United Kingdom | 388 | 885 |
| India | 294 | 561 |
| Canada | 273 | 755 |
| France | 184 | 613 |
| Germany | 174 | 581 |
| Netherlands | 103 | 290 |

## How we counted

We used two free, public sources and did not visit any of the sites ourselves.

1. **Linking domains.** Common Crawl publishes a graph of which domains link to which. We took the release for October, November and December 2026, with 126.1 million domains, and counted every domain that points to `buymeacoffee.com`, its short link `coff.ee`, or `ko-fi.com`. We left out the services' own domains.
2. **Home pages.** We drew 900 of the 82,542 domains at random and read the latest copy of each home page in Common Crawl's archive. We looked for a link to a creator page or for the widget code.
3. **Kinds of sites.** An AI model read the title and description of the 304 home pages with a button or link, and gave each one label. Nobody checked the labels by hand.
4. **Popular sites.** We took HTTP Archive's published counts for November 2026 without changing them. A site counts there when any of its tested pages matches.

The [analysis script](https://codefloe.com/Goodfolk.eu/quietjar/src/branch/main/scripts/research/coffee-buttons.py) is public, so you can run the same count or repeat it next year.

## What these numbers miss

The home page estimate is more likely too low than too high. These are the main reasons:

- **Buttons on other pages.** A button that only shows on blog posts or an about page is not in the home page figure.
- **Buttons added by scripts.** We read the HTML before any script runs. A tag manager or page builder can add a button later, and we do not see it.
- **Missing home pages.** The archive had a usable home page for 722 of the 900 domains. We counted the other 178 as having no button.
- **Shared platforms.** All sites under an address such as `github.io` or `blogspot.com` count as one domain, however many of them have a button.
- **Sites outside the crawl.** Common Crawl does not visit every website, and some owners block it.

One thing works in the other direction. A few home pages link to somebody else's page, for example that of the person who built the site. We did not separate those.

We also cannot say how much money any of these buttons bring in. The data shows that a button exists, and nothing about who clicks it. For that, we collected [15 public cases of what a donate button makes](/articles/how-much-does-a-donate-button-make/).

## Use the chart or the numbers

You are welcome to reuse both, with a link to this page. This code places the chart on your site:

```html
<a href="https://quietjar.com/en/articles/how-many-websites-use-buy-me-a-coffee-and-ko-fi/">
  <img
    src="https://quietjar.com/images/research/donation-button-site-kinds.svg"
    alt="Kinds of sites with a Buy Me a Coffee or Ko-fi button: software 26.6%, blogs 19.1%, music and podcasts 11.2%"
    width="720"
    height="466"
  />
</a>
```

We make [QuietJar](/features/), a donation button that disappears when its goal is met, so we compete with both services. That is a good reason to check our method, and the script lets you do that.

If you are choosing between the two, start with [Ko-fi and Buy Me a Coffee side by side](/articles/ko-fi-vs-buy-me-a-coffee/). For other options on your own site, see [the best donation widgets](/articles/best-donation-widgets-for-your-website/).
