---
title: "PayPal donate button: setup in 4 steps, and fees"
description: Make a PayPal donate button with a personal or business account. See the four steps, what you keep of a €5 gift and how to add it to Squarespace.
publishedDate: 2026-12-26
updatedDate: 2026-12-30
pillar: audience
readNext:
  - can-you-use-stripe-to-accept-donations
  - best-donation-widgets-for-your-website
  - how-to-add-a-donate-button-to-your-website
draft: false
faq:
  - question: Can I create a PayPal donate button with a personal account?
    answer: Yes. PayPal says you can use a personal account to create a donation page, but you cannot change the page afterwards. A business account lets you edit it and gives you more options.
  - question: How much does PayPal charge for donations?
    answer: In the Netherlands 3.40% + €0.35, so €0.52 on a €5 donation. In the United States 2.89% + $0.49, so $0.63 on $5. Donations from other countries can cost more, and confirmed charities pay less. Rates checked on 30 December 2026.
  - question: How do I add a PayPal donate button to Squarespace?
    answer: Choose "Get a link" on PayPal's button page, then add a button block in Squarespace and paste the link under URL. You need no code. Squarespace also has its own donation block that works with PayPal, but on the Basic plan it adds a 2% fee.
  - question: Do donors need a PayPal account?
    answer: Usually not. PayPal says people without an account can donate with a debit or credit card on most of its online products. On the card form we opened, donors fill in their name, address, phone number and email.
  - question: Why is my PayPal donate button not showing?
    answer: Most often the site builder removed the code. Paste it in a block for custom HTML, not in a text block. If your plan does not allow forms or scripts, link a normal button to your PayPal donation link instead.
  - question: What is the difference between a PayPal donate button and PayPal.Me?
    answer: A donate button opens a donation page with your text, suggested amounts and a monthly option. PayPal.Me is a short personal link where people type an amount and send you money. PayPal does not present it as a donation tool.
---

To make a PayPal donate button, log in at [paypal.com/donate/buttons](https://www.paypal.com/donate/buttons), choose **Customize a button**, go through four short steps, and paste the code into your website. No website, or no place for code? Choose **Get a link** on the same page and share that.

The short answers to the other questions people have:

- **Account:** a personal account works, but you cannot edit the donation page later. With a [business account](#what-kind-of-paypal-account-do-you-need) you can, and you do not need a company to open one.
- **Fees:** nothing to set up. On a €5 donation to a Dutch account PayPal takes €0.52, and on $5 to a US account $0.63. [See the rates](#what-does-paypal-charge-on-a-5-or-10-donation).
- **Squarespace:** put your PayPal link behind a normal button. [See the steps](#how-do-you-add-a-paypal-donate-button-to-squarespace).

We checked the fees and rules on PayPal's own pages on 30 December 2026. We did not log in to PayPal, so the setup steps come from its help and developer pages. Labels on your screen can differ a little.

## What kind of PayPal account do you need?

A business account is the best fit if you mainly use PayPal to receive donations. A personal account can make a button too, with fewer options.

| Account | Can you make a button? | Good to know |
| --- | --- | --- |
| Personal | Yes | You cannot change the donation page after you create it |
| Business | Yes | You can edit it later, and you get more options |
| Business, confirmed as a charity | Yes | Lower fee, after PayPal has checked your organization |

Some guides say a personal account cannot do this. PayPal's own [button page](https://www.paypal.com/donate/buttons) says it can: "You can use a personal account to create a donation page, but you won't be able to make updates to your page after creation."

A personal account is fine to try it out. For a business account you do not need a company. PayPal's [user agreement for the Netherlands](https://www.paypal.com/nl/legalhub/paypal/useragreement-full?locale.x=en_NL) says business accounts are for "people and organisations (whether incorporated or not)" that mainly receive payments for sales or donations. The [US agreement](https://www.paypal.com/us/legalhub/paypal/useragreement-full) is stricter: if you open the account mainly for business or commercial activity, it has to be a business account.

### How do you set up a PayPal account to receive donations?

1. **Open the account.** Sign up on PayPal and choose a business account. Do you have a personal account already? PayPal's [help page](https://www.paypal.com/us/cshelp/article/how-do-i-upgrade-or-downgrade-my-paypal-account-help339) says you can go to **Settings** and click **Upgrade to a Business Account**.
2. **Decide if you want two accounts.** You can have one personal and one business account, each with its own email address. That keeps donations apart from your private payments. Most business accounts cannot go back to personal.
3. **Confirm who you are.** Do this before you share the button. PayPal says new sellers get faster access to their money once they confirm their identity.
4. **Add your bank account,** so you can move the donations out of PayPal.
5. **Test your access.** Log in at [paypal.com/donate/buttons](https://www.paypal.com/donate/buttons). If you can start making a button, your account may use it.

### What if you are a charity?

Do you collect money as a charity or nonprofit? PayPal lists that as an activity that [needs its approval](https://www.paypal.com/nl/legalhub/paypal/acceptableuse-full?locale.x=en_NL). To get the lower fee, you also show that your organization is registered and that you represent it. PayPal calls this [confirming your charity](https://www.paypal.com/us/cshelp/article/what-information-do-i-need-to-provide-to-confirm-my-charity-status-help223).

## How do you create the button?

Go to [paypal.com/donate/buttons](https://www.paypal.com/donate/buttons), log in and choose **Customize a button**. PayPal's [developer blog](https://developer.paypal.com/community/blog/how-to-add-donations-to-your-website-with-paypals-donate-sdk/) describes four steps:

1. **Customize your button.** Pick a small or large PayPal button, or upload your own image.
2. **Set up your donation page.** Add a logo, a banner and a short message. Choose if the page opens full screen or in a pop-up.
3. **Set the donation details.** Pick the currency. Then choose one fixed amount, any amount, or three suggestions plus a free amount. You can also offer monthly donations here, and let donors add a little to cover the fee.
4. **Set up the payment page.** Decide if donors can [leave a note](https://www.paypal.com/us/cshelp/article/how-do-i-create-a-donate-button-with-a-text-field-ts1513), if you need their mailing address, and where they land after they pay.

Then click **Publish** and copy the code.

Two tips. Say in one line what the money is for, because donors see that text right before they decide. And only ask for a mailing address if you will send something.

With a personal account, check everything twice before you publish. You cannot edit the page later.

## What does PayPal charge on a 5 or 10 donation?

PayPal takes a percentage plus a fixed amount. The fixed amount hurts most on small donations.

| Donation | Account in the Netherlands | Account in the United States |
| --- | --- | --- |
| Standard fee | 3.40% + €0.35 | 2.89% + $0.49 |
| You keep of 5 | €4.48 (fee €0.52) | $4.37 (fee $0.63) |
| You keep of 10 | €9.31 (fee €0.69) | $9.22 (fee $0.78) |
| Fee for a confirmed charity | 1.50% + €0.35 | 1.99% + $0.49 |

Sources: PayPal's fee pages for [the Netherlands](https://www.paypal.com/nl/business/paypal-business-fees) and [the United States](https://www.paypal.com/us/business/paypal-business-fees), both last updated on 4 November 2026. We rounded to the cent.

Donations from abroad can cost more. For a Dutch account, PayPal adds nothing within the European Economic Area, 1.29% from the UK and 1.99% from other countries. A US account pays 1.50% extra on every international donation.

Your country may have other rates, so open the fee page for your own country. The donor pays no PayPal fee, unless PayPal has to convert the currency.

## How do you add a PayPal donate button to Squarespace?

The easiest way is a normal Squarespace button that links to your PayPal donation link. You need no code for it.

1. On [PayPal's button page](https://www.paypal.com/donate/buttons), choose **Get a link** and copy your donation link.
2. In Squarespace, edit the page, click **Add block** and choose **Button**.
3. Click the pencil icon and change the text, for example to "Donate with PayPal".
4. Click **Attach link** and paste your PayPal link under **URL**.
5. Save, then test the button on your phone.

These steps follow Squarespace's guide to [button blocks](https://support.squarespace.com/hc/en-us/articles/206543907) in version 7.1. We did not test them in a Squarespace account.

There are two other ways, and they work differently:

| | Button with a PayPal link | PayPal's code in a code block | Squarespace's own donation block |
| --- | --- | --- | --- |
| What you add | A button block | A [code block](https://support.squarespace.com/hc/en-us/articles/206543167-Add-custom-code-to-a-page-with-code-blocks) set to HTML | A [donation block](https://support.squarespace.com/hc/en-us/articles/206543967), with PayPal connected in the Payments panel |
| Plan | No limit that we found | Core, Plus or Advanced if the code has JavaScript, as the pop-up version does | Basic, Core, Plus, Advanced and some older plans |
| Extra fee from Squarespace | None that we found | None that we found | [2% on Basic](https://support.squarespace.com/hc/en-us/articles/27853679334157), 0% on Core, Plus and Advanced |
| Monthly donations | Yes, set on PayPal | Yes, set on PayPal | Not through PayPal, only with Stripe or Squarespace Payments |
| PayPal account needed to donate | Usually not | Usually not | Yes, says Squarespace, if they pay with PayPal |

The donation block looks the most like the rest of your site. But it always asks donors for an email address and phone number, and we could not confirm that PayPal's donation rate applies there. Look at the fee on your first donation.

Did you paste code and see nothing? Leave **Display Source** off. Squarespace also hides some code while you are logged in, so check the page in a private window.

## What does the HTML code look like?

PayPal gives you the code, and you should copy it from there. A basic version is a small form with an image as the button:

```html
<form action="https://www.paypal.com/donate" method="post" target="_top">
  <input type="hidden" name="hosted_button_id" value="YOUR_BUTTON_ID" />
  <input
    type="image"
    src="https://www.paypalobjects.com/en_US/i/btn/btn_donate_LG.gif"
    name="submit"
    alt="Donate with PayPal"
  />
</form>
```

The `hosted_button_id` tells PayPal which donation page to open. If you have a personal account, your code has a field called `business` instead, with your email address or account ID. That difference is in PayPal's [developer documentation](https://developer.paypal.com/sdk/donate/).

We put this form on a test page with the button ID of a public donation page, and it opened the right page. We did not pay.

The pop-up version works with a script from PayPal, so your site must allow scripts.

### Where do you paste it?

Paste the code where the button should appear, in a place that accepts HTML:

- **WordPress:** add a Custom HTML block to the page.
- **Squarespace:** use a code block, or a button with your link. See [the steps above](#how-do-you-add-a-paypal-donate-button-to-squarespace).
- **Wix:** link a normal Wix button to your donation link. Wix puts pasted code [in an iframe](https://support.wix.com/en/article/wix-editor-embedding-a-site-or-a-widget), a small page inside your page, and a link avoids that.
- **Your own HTML:** paste it inside `<body>`, for example under an article or on your about page.

Then open the live page on your phone and tap the button. Check the name, the currency and the amounts.

## Should you use a button or a payment link?

Use the button if you can add HTML to your site. Use the link everywhere else, because it works without any code.

| | Donate button | Donation link | PayPal.Me |
| --- | --- | --- | --- |
| What you get | HTML code for your site | A web address and a QR code | A short personal address |
| Good for | A page on your own site | Social media, email, a README | Friends who owe you money |
| Your own message and suggested amounts | Yes | Yes | No, but you can add one amount to the link |

A donation link looks like `https://www.paypal.com/donate/?hosted_button_id=...`. You can put it behind your own button too, with your own text and colors:

```html
<a href="https://www.paypal.com/donate/?hosted_button_id=YOUR_BUTTON_ID">
  Support this site with PayPal
</a>
```

[PayPal.Me](https://www.paypal.com/us/cshelp/article/paypalme-frequently-asked-questions-help432) is something else. You get one address per account and cannot change it. A business account can only receive payments for goods and services through it.

Do not use the donate button to sell things. PayPal's [US agreement](https://www.paypal.com/us/legalhub/paypal/useragreement-full) says it may take the button away if you do.

## What does the donor see?

The donor clicks your button and goes to a page on PayPal, or gets a pop-up. We opened the public donation pages of three open source developers, from the Netherlands. Each showed a name, an amount, and two buttons: one for PayPal and one for a debit or credit card.

### Do donors need a PayPal account?

Usually not. PayPal says donors without an account can [pay by card](https://www.paypal.com/us/cshelp/article/can-my-organization-accept-donations-from-donors-who-don%E2%80%99t-have-paypal-accounts-help227) on "most PayPal online products". The card form we opened said "No PayPal account required".

That form is long, though. For a €5 donation it asked for the card details, name, address, phone number and email. Someone who already has PayPal can log in instead.

We saw no [Apple Pay, Google Pay or iDEAL | Wero](/articles/donate-button-apple-pay-google-pay-ideal/) on those three pages. We used one desktop browser, so your donors may see something else.

## What can go wrong, and how do you fix it?

### The button does not show up

Your site builder probably removed the code. On WordPress.com, for example, forms and scripts [disappear after you save](https://wordpress.com/support/wordpress-editor/blocks/custom-html-block/#code-disappears-after-saving) unless you have a paid plan with hosting features switched on. Squarespace asks for a Core, Plus or Advanced plan if the code has JavaScript.

The quickest fix is the donation link. Put it behind a normal button or image, and you need no form or script.

Does your site have a content security policy? That is a list of outside addresses your pages may load. PayPal's [troubleshooting page](https://www.paypal.com/us/cshelp/article/paypal-pay-links-and-buttons-troubleshooting-tips-help1137) for its payment buttons shows which PayPal addresses to allow.

### Your money is on hold

New accounts can have to wait. PayPal says it holds the first payments of new sellers for [up to 21 days](https://www.paypal.com/us/cshelp/article/new-paypal-account-%E2%80%93-payments-on-hold-and-accessing-your-money-quicker-help848), and the same can happen if you have not received payments for a while. That page talks about sellers. It does not say if donations are treated differently.

Confirm your identity, bank account and phone number early. Then click **Know your options** under your balance, where PayPal shows the reason and what you can do. Do not promise to spend the money next week if your account is new.

### Your account is limited

A limited account cannot do everything, such as withdraw money. PayPal [lists the reasons](https://www.paypal.com/us/cshelp/article/why-is-my-paypal-account-limited-help534), including a legal check, a sudden rise in payments, or an account you hardly use. It usually asks you for documents.

Look in the Resolution Center on PayPal itself, not at a link in an email. If you see no limitation there, PayPal says the email may be fake.

### Your country has other rules

PayPal does not offer the same thing everywhere. Two examples:

- **Brazil:** PayPal's [donation help page](https://www.paypal.com/us/cshelp/article/how-do-i-accept-donations-with-paypal-help200) says only nonprofit accounts with a CNPJ, a Brazilian registration number, can receive donations.
- **India:** the [Indian agreement](https://www.paypal.com/in/legalhub/paypal/useragreement-full) describes receiving payments for goods and services sold abroad. It does not mention donations, so ask PayPal first.

We found no complete list of countries. The simplest test is PayPal's own: try to start a button in your account.

## When is something else a better choice?

Stay with PayPal if your supporters already use it, or if you want one link that many people recognize. PayPal also has campaign pages with a comment wall for donors. Look further if one of these fits you better:

| You want | Look at | Why, and what to know |
| --- | --- | --- |
| PayPal plus a creator page | [Ko-fi](https://ko-fi.com) | Uses your own PayPal or Stripe account. New accounts pay 5% on tips until you switch off Standard mode |
| Members and a shop in one place | [Buy Me a Coffee](https://buymeacoffee.com) | Easy to start. Takes 5% plus payment costs, and we found no PayPal |
| A link with lower fees | [Stripe Payment Links](https://stripe.com/payments/payment-links) | €0.33 on a €5 donation with a standard European card. You need a Stripe account |
| Forms and donor records for a charity | [Donorbox](https://donorbox.org) or [Zeffy](https://www.zeffy.com) | Made for fundraising. Check the countries and plans first |
| A button on your site that stops asking | QuietJar | You set a goal for a real cost, and the button hides when it is met. No PayPal |

QuietJar is ours, so here is the plain version. Supporters pay on your own page by card, Apple Pay or Google Pay. iDEAL | Wero and other local methods need a short request, and they are not available in every country. There is [no platform fee](/pricing/): on €5 with a standard European card and a euro account you keep €4.67, or €4.57 with the optional 2% contribution. It has no memberships and no shop, and your donors cannot pay with PayPal.

Not sure PayPal is the right way at all? Our guide on [how to add a donate button to your website](/articles/how-to-add-a-donate-button-to-your-website/) puts the four ways side by side. You can also read more about each option:

- [What each platform takes from a €5 donation](/articles/what-each-platform-takes-from-a-5-euro-donation/), PayPal included
- [Stripe donations: who can accept them](/articles/can-you-use-stripe-to-accept-donations/)
- [Ko-fi vs Buy Me a Coffee](/articles/ko-fi-vs-buy-me-a-coffee/)
- [The best donation widgets for your website](/articles/best-donation-widgets-for-your-website/), with options for charities

## Your next step

If PayPal fits, make the button today and send yourself the link. Open it on your phone and read the page as if you were a donor. Is it clear who gets the money and what it is for?

If you would rather have people pay on your own page, towards a goal that ends, see [how QuietJar works](/features/).
