---
title: FUNDING.yml explained, and what it misses
description: Where FUNDING.yml goes, every key GitHub supports, a full example to copy, and how to fix a Sponsor button that is missing, grey or sends people nowhere.
publishedDate: 2026-12-29
pillar: audience
readNext:
  - github-sponsors-guide
  - add-a-support-button-to-your-docs-site
  - cover-your-hosting-bill-with-a-monthly-goal
draft: false
faq:
  - question: Where do I put FUNDING.yml?
    answer: Put it in the .github folder of your repository, on the default branch, so the path is .github/FUNDING.yml. To cover every repository you own, put it in a public repository named .github under your account or organization. A repository with its own FUNDING.yml ignores that default.
  - question: Why is my GitHub Sponsor button not showing?
    answer: Usually because Sponsorships is off under Settings, General, Features. Forks often have it off, even when they contain a valid file. If the button is there but grey, GitHub found no link it can use, for example because the GitHub username has no active Sponsors profile.
  - question: Do I need GitHub Sponsors to use FUNDING.yml?
    answer: No. You can leave out the github key and list only other platforms, such as Ko-fi, Open Collective or up to four custom links. The Sponsor button then opens a list of those links.
  - question: How many custom links can FUNDING.yml have?
    answer: Up to four. Write each one in full, starting with https://, and put it in quotes. Without https:// the link opens a page on github.com that does not exist.
  - question: Does FUNDING.yml work in a fork?
    answer: The file is copied, but the button is usually off. The owner of the fork can switch it on in the settings of the fork. The button then shows the links in the fork's own copy of the file.
---

`FUNDING.yml` is a small text file that puts a Sponsor button on your GitHub repository. Save it as `.github/FUNDING.yml` on your default branch, list where people can support you, and switch on **Sponsorships** in the repository settings. The button then opens a list of your links.

The file only holds links. Your supporters pay on the platforms behind those links, and nothing in the file tells them what the money is for.

If your button is missing or grey, go straight to [the fixes](#why-is-my-sponsor-button-not-showing).

## Where does FUNDING.yml go?

It goes in the `.github` folder, on the default branch. That is the location [GitHub documents](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/displaying-a-sponsor-button-in-your-repository).

You need admin rights on the repository to switch the button on:

1. Open the repository and go to **Settings > General**.
2. Under **Features**, select **Sponsorships**.
3. Click **Set up sponsor button**. GitHub opens a template of the file.
4. Fill in the lines you need, delete the rest, and commit to the default branch.

You can also create the file yourself, but check that **Sponsorships** is on afterwards.

### One file for all your repositories

Create a **public** repository named `.github` under your account or organization, and add the file there as `.github/FUNDING.yml`. The folder has the same name as the repository, so the full path looks double: `your-name/.github/.github/FUNDING.yml`.

GitHub uses it as the [default](https://docs.github.com/en/communities/setting-up-your-project-for-healthy-contributions/creating-a-default-community-health-file) for every repository you own that has no funding file. A repository with its own file uses that one instead, so repeat any shared links there.

## A FUNDING.yml example to copy

Most projects need two or three lines:

```yaml
github: your-username
ko_fi: your-username
custom: ["https://example.com/support"]
```

Here is every key in GitHub's documentation, checked on 29 December 2026. Keep the lines you use and delete the others:

```yaml
github: [your-username, second-maintainer]
patreon: your-username
open_collective: your-collective
ko_fi: your-username
buy_me_a_coffee: your-username
liberapay: your-username
thanks_dev: u/gh/your-username
polar: your-username
issuehunt: your-username
tidelift: npm/your-package
community_bridge: your-project
custom: ["https://example.com/support", "https://example.com/hosting"]
```

A few keys have their own rules:

| Key | What to know |
| --- | --- |
| `github` | One organization and up to four people. Use the username, not the profile link. |
| `tidelift` | Platform, slash, package. The platform is `npm`, `pypi`, `rubygems`, `maven`, `packagist` or `nuget`. |
| `thanks_dev` | Starts with `u/gh/`. |
| `community_bridge` | The old name of LFX Mentorship, still used as the key. |
| `custom` | One link, or up to four in square brackets. |

All other platforms take one name each. GitHub's API also lists `LFX_CROWDFUNDING` as a platform, but the documentation does not mention a key for it. Older templates contain `otechie`, which is no longer in the documentation.

### How do custom links work?

Write the full address with `https://`, and put it in quotes. GitHub requires quotes when a link with a colon sits inside square brackets, and every `https://` link has a colon.

```yaml
# Works
custom: ["https://paypal.me/yourname", "https://example.com/support"]

# Sends people to a page on github.com
custom: [paypal.me/yourname]
```

The second version is easy to miss, because the button looks fine. We clicked through one on a repository with 9,000 stars. Its `paypal.me/...` link pointed to `github.com/<owner>/paypal.me/...` instead of PayPal. Other maintainers [reported the same problem](https://github.com/orgs/community/discussions/213189) in November 2026.

GitHub's documentation now asks for a full address. If you copied an older example, check yours.

## Why is my Sponsor button not showing?

First look at what you see. A missing button is a settings problem in most cases. A grey button means that GitHub found no link it can use.

| What you see | Likely cause | Fix |
| --- | --- | --- |
| No button | Sponsorships is off | Turn it on under **Settings > General > Features** |
| No button on a fork | Forks often have it off, even with a valid file | Turn it on in the settings of the fork |
| Grey button | The only `github` name has no active Sponsors profile | Finish your GitHub Sponsors setup, or add another platform |
| Grey button | A misspelled key, such as `ko-fi` for `ko_fi` | Copy the key from the example above |
| Grey button | A link where a username belongs | Write `github: name`, not `github: https://github.com/sponsors/name` |
| Grey button | The wrong folder, such as `github` without the dot | Move the file to `.github/FUNDING.yml` |
| Old links, or none | Your change is on another branch | Merge it into the default branch |
| Links you did not add | The default file of the account is used | Add a file to this repository |
| Button works, link does not | A custom link without `https://` | Write the full address |

One misspelled key does not break the others. In the files we checked, GitHub skipped the key it did not know and showed the rest.

### Ask GitHub what it sees

If you use the [GitHub CLI](https://cli.github.com/), this command shows both halves of the problem:

```sh
gh api graphql -f query='{
  repository(owner: "OWNER", name: "REPO") {
    hasSponsorshipsEnabled
    fundingLinks { platform url }
  }
}'
```

If `hasSponsorshipsEnabled` is `false`, the setting is off. If `fundingLinks` is empty, the problem is in the file or in your Sponsors profile.

### How we checked this

On 29 December 2026 we compared the funding files of 483 public repositories with the links GitHub made from them:

- **A Sponsors profile matters.** In 22 repositories, the file named only GitHub accounts without an active Sponsors profile. None of them got a link.
- **The button can be off with a good file.** 23 repositories had working links and no button, because the setting was off.
- **Forks start quiet.** We looked at the 50 most starred forks of curl and of Home Assistant. 70 had a copy of the file, and one had the button on.
- **The location is less strict than people say.** Files in the main folder, in `docs`, or ending in `.yaml` worked too. We would still use `.github/FUNDING.yml`, because that is what GitHub promises.

We only read public pages and created nothing. So we did not test private repositories, or how fast a change shows up.

## What do visitors see?

On a desktop, visitors see a Sponsor button at the top of the repository, next to Watch, Fork and Star. It opens a window with the GitHub Sponsors accounts first and the other links below. The same links sit in the right column, under **Sponsor this project**.

On the mobile website, which we opened in a phone-size window, the button is also near the top. The **Sponsor this project** block moves below the README, so on a long README hardly anyone gets that far. The button appears for people who are not signed in too.

You can link straight to the window by adding `?sponsor=1` to the address of your repository, as in `https://github.com/vitejs/vite?sponsor=1`. That is handy in release notes.

### Where is the button missing?

- **Other pages of the repository.** We saw no button on the issues, pull requests and releases pages of Vite.
- **Most forks**, as explained above.
- **npm.** A package page there has its own "Fund this package" link, which comes from `package.json`.
- **Your docs site.** The file does nothing outside GitHub's pages.
- **Perhaps the GitHub app.** Its [documentation](https://docs.github.com/en/get-started/using-github/github-mobile) does not mention sponsoring, and people have [asked for it](https://github.com/orgs/community/discussions/43224). We did not test the app.

## What does FUNDING.yml miss?

It misses the reason to give. The file has no field for what the money pays for, how much you need, or how far along you are. Visitors see a list of platform names and have to work out the rest.

GitHub Sponsors fills part of that gap. You can set [one goal at a time](https://docs.github.com/en/sponsors/receiving-sponsorships-through-github-sponsors/managing-your-sponsorship-goal) for your account, as a number of sponsors or a monthly amount. It belongs to the account, not to one repository.

The other gap is reach. People who install your package and read your docs may never open the repository, so they never see the button.

### When GitHub Sponsors alone is enough

Stay with GitHub Sponsors if your supporters are developers with a GitHub account and your project lives in the repository. It [charges no fees](https://docs.github.com/en/sponsors/receiving-sponsorships-through-github-sponsors/about-github-sponsors-for-open-source-contributors) on sponsorships from personal accounts. Nothing beats that on price, including our own tool. Not signed up yet? See [who can join, and when it pays out](/articles/github-sponsors-guide/).

### When to add something next to it

If you have a docs site and a real bill to cover, put an ask there too. That is what QuietJar does, and we make it. You set a goal for a cost, like this month's hosting. The button on your site shows the progress, and it disappears once the goal is met. Supporters do not need an account.

You can use it in two places:

- **On your docs site**, as a button. Here are the [steps for Docusaurus, VitePress and Starlight](/articles/add-a-support-button-to-your-docs-site/).
- **In FUNDING.yml**, as a custom link to your QuietJar page, which shows your goal:

```yaml
github: your-username
custom: ["https://quietjar.com/@yourname"]
```

There is no platform fee. You pay Stripe's processing, plus an [optional contribution](/pricing/) that you can set to 0%.

## What about funding.json and npm's funding field?

They are separate files for other readers. GitHub documents neither of them as a source for the Sponsor button.

| File | Who reads it | What it holds |
| --- | --- | --- |
| `FUNDING.yml` | GitHub | Links to platforms |
| `funding` in `package.json` | npm | One or more links |
| `funding.json` | FLOSS/fund | Who you are, your projects, and plans with amounts |

**For an npm package**, add the field to `package.json`. It feeds the link on the package page and the [`npm fund`](https://docs.npmjs.com/cli/commands/npm-fund) command. Vite points it at its own Sponsor window:

```json
{
  "funding": "https://github.com/vitejs/vite?sponsor=1"
}
```

**For a larger project**, look at [funding.json](https://fundingjson.org/). It is the only one of the three that says how much you need and what for. FLOSS/fund uses it for applications, and its grants [start at $10,000](https://floss.fund/faq/). The fund looks for existing, widely used projects, so a new library is unlikely to qualify.

## Next step

Open your repository in a private window and click your own Sponsor button. Follow every link to the end, because a link that goes nowhere looks the same as a good one.

Then look at where your users really are. If that is your docs, [add a support button there](/articles/add-a-support-button-to-your-docs-site/) as well.
