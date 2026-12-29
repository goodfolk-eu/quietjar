=== QuietJar ===
Contributors: neogenix
Tags: donation, donate button, donation goal, stripe, support
Requires at least: 6.3
Tested up to: 7.2
Requires PHP: 7.4
Stable tag: 1.0.0
License: GPL-2.0-or-later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

A support button with a goal. Visitors pay on your page, and the button hides once the goal is met.

== Description ==

A donate button that is always there becomes wallpaper. People scroll past it.

QuietJar works with goals that end. You set a goal for a real cost, such as this month's hosting. The button shows up on your site with a progress bar, your visitors cover the cost, and the button hides. A monthly goal brings it back when the next month starts.

= What you get =

* A block, a shortcode and an optional floating button on every page.
* A checkout on your own page, with cards, Apple Pay and Google Pay. Local methods such as iDEAL | Wero need a short request in your QuietJar dashboard first.
* One-off and monthly donations.
* A button that steps back for a while after someone gives.
* Your own text, color, font, amounts and currency.

= What it costs =

The plugin is free. QuietJar has no monthly fee and no platform fee. You pay Stripe's processing costs, and you choose an optional contribution to QuietJar in the dashboard. It is 2% by default, and 0% is fine.

You need a free QuietJar account and a Stripe account to receive donations. QuietJar is a product of Goodfolk, a non-profit foundation in Amsterdam.

== Installation ==

1. Install and activate the plugin.
2. Sign up at [quietjar.com](https://quietjar.com), add the address of your site and connect Stripe.
3. Add a goal in the dashboard, then copy the code from the widget page.
4. In WordPress, go to Settings > QuietJar, paste the code and save. The plugin fills in the settings for you.
5. Add the QuietJar block to a page, or turn on the floating button.

= Shortcode =

Use `[quietjar]` where you cannot add a block. You can change the goal and the texts for one page:

`[quietjar goal="qg_your_goal_id" headline="Keep this guide free" text="Hosting costs €20 a month." button="Chip in"]`

== Frequently asked questions ==

= Why do I not see the button? =

There are four common reasons:

* The site key is missing under Settings > QuietJar.
* Your goal is met, so the button is hidden until the next one starts.
* You closed the button or donated. Try a private window.
* Another plugin still serves an old copy of the page. Clear its cache.

= Why does the checkout say that payments are not set up? =

QuietJar only takes payments from the site address in your dashboard. Check that it matches the address of your WordPress site and that Stripe is connected.

= Can I show two buttons on one page? =

No. A page shows one button. If a page has its own block or shortcode, the floating button stays away there.

= Can I use my own QuietJar server? =

Yes. QuietJar is open source, and there is a [self-hosting guide](https://codefloe.com/Goodfolk.eu/quietjar/src/branch/main/docs/self-hosting.md). Fill in your own address under Settings > QuietJar. The plugin then loads the button from your server and not from quietjar.com.

= Does the plugin track my visitors? =

No. It has no analytics and sets no cookies. The button remembers in the visitor's browser that they closed it or donated. The section on external services lists every connection.

= What happens when I delete the plugin? =

It removes its settings from your database. Your QuietJar account and your goals stay as they are.

== External services ==

This plugin needs two external services to work. The connections start in the visitor's browser, only on pages that show the button. Your WordPress server does not contact them.

= QuietJar =

QuietJar provides the button, the goal and the donation. These connections go to quietjar.com and api.quietjar.com, or to your own server if you filled one in:

* When a page with the button loads, the browser downloads the button script from quietjar.com. If you set a goal, it also sends the goal ID to look up the progress.
* When a visitor starts a donation, it sends your site key, the goal ID, the amount, the choice for monthly and the address of the page.
* When a visitor returns from a payment, it sends your site key and the payment session ID to check the result.
* When a visitor leaves a name or a message after donating, it sends those too.

As with any connection, the server also sees the IP address and the browser type.

[Terms](https://quietjar.com/en/legal/terms/) and [privacy policy](https://quietjar.com/en/legal/privacy-policy/) of QuietJar.

= Stripe =

Stripe handles the payment. When a visitor has chosen an amount and continues, the button loads Stripe's script from js.stripe.com. Payment details go straight to Stripe, and never to QuietJar or to your WordPress site. Stripe also collects device data to prevent fraud and can set cookies for that.

[Terms](https://stripe.com/legal/end-users) and [privacy policy](https://stripe.com/privacy) of Stripe.

== Source code ==

The plugin contains no minified code. Its source, and the source of the button script it loads, are in the [QuietJar repository](https://codefloe.com/Goodfolk.eu/quietjar).

== Screenshots ==

1. The button inside a page, with a goal.
2. The settings page.
3. The block in the editor.

== Changelog ==

= 1.0.0 =
* First version.
