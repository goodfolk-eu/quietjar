# Self-hosting QuietJar

You can run the button, the dashboard and the API on your own server. This guide sets up one server with Docker and Caddy, on one address: `https://donate.example.com`. Use your own address wherever you see that one.

Read [what is not supported](#limits-and-what-is-not-supported) before you start. You also become the one who runs the Stripe platform account, so refunds, disputes, tax and privacy questions come to you.

## What you need

- A Linux server with Docker and Docker Compose, on x86-64 or ARM64
- [Bun](https://bun.sh) 1.4 and git, to build the website. You can build on another computer and copy the files over
- A domain name that points to your server, with ports 80 and 443 open. Real payments need HTTPS on the normal port
- A Stripe account with [Connect](https://stripe.com/connect) turned on
- Optional: a [Scaleway](https://www.scaleway.com/en/transactional-email-tem/) account to send email
- Optional: a [bunny.net](https://bunny.net) account with a storage zone, for photos on support pages

There are three parts:

| Part | What it is |
| --- | --- |
| Backend | The API, in a Docker container. It also draws the button images with a built-in Chromium |
| Website | Static files with the dashboard, the support pages and the button script |
| Database | One SQLite file. A remote libSQL database works too |

## 1. Get the code

```bash
git clone https://codefloe.com/Goodfolk.eu/quietjar.git
cd quietjar
git checkout v1.0.0
```

`v1.0.0` is the first tagged version. Git says you are in "detached HEAD" state after the checkout, which is fine here. The `main` branch has the newest code, which may not be part of a tagged version yet.

## 2. Set up Stripe

Start in test mode. Repeat these steps in live mode once everything works.

1. Turn on Connect in your Stripe Dashboard and fill in the platform profile. You need this even if you are the only user: your own site is a connected account under your platform.
2. Copy the secret key and the publishable key.
3. Add a webhook endpoint for `https://donate.example.com/api/stripe/webhook`. Choose events from **connected accounts**, not from your own account.
4. Select these events: `account.updated`, `checkout.session.completed`, `checkout.session.async_payment_succeeded` and `invoice.paid`.
5. Copy the signing secret of the webhook.

## 3. Configure the backend

```bash
cp apps/backend/.env.example apps/backend/.env
```

Fill in `apps/backend/.env`:

```bash
BUNNY_DATABASE_URL="file:/data/quietjar.db"
BETTER_AUTH_SECRET=""      # the output of: openssl rand -base64 32
PUBLIC_BACKEND_URL="https://donate.example.com"
PUBLIC_FRONTEND_URL="https://donate.example.com"
TRUSTED_ORIGINS="https://donate.example.com"
STRIPE_SECRET_KEY=""
STRIPE_PUBLISHABLE_KEY=""
STRIPE_WEBHOOK_SECRET=""
```

Always set `BETTER_AUTH_SECRET`. The backend starts without it, but then it uses a default that anyone can read in the source code.

## 4. Build the website

```bash
cp apps/frontend/.env.example apps/frontend/.env
# set both addresses in apps/frontend/.env to https://donate.example.com
bun install --frozen-lockfile
bun run build:frontend
```

The files end up in `apps/frontend/dist`. The addresses are part of the built files, so build again if they change.

## 5. Start it

Save this as `Caddyfile` in the root of the repository. Caddy gets the HTTPS certificate for you.

```caddyfile
donate.example.com {
	root * /srv

	handle /api/* {
		reverse_proxy backend:3000
	}

	handle {
		@supportPage path_regexp ^/@[^/]+/?$
		rewrite @supportPage /hosted/index.html
		file_server
	}

	header Content-Security-Policy "frame-ancestors 'none'"
}
```

Save this as `compose.yaml` next to it:

```yaml
services:
  backend:
    build:
      context: .
      dockerfile: apps/backend/Dockerfile
    env_file: apps/backend/.env
    volumes:
      - quietjar-data:/data
    restart: unless-stopped

  web:
    image: caddy:2
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./Caddyfile:/etc/caddy/Caddyfile:ro
      - ./apps/frontend/dist:/srv:ro
      - caddy-data:/data
    restart: unless-stopped

volumes:
  quietjar-data:
  caddy-data:
```

Then start both:

```bash
docker compose up -d --build
docker compose logs backend
```

The log should say that the backend is listening. The tables are created on the first start.

If you use nginx or another web server, it has to do three things: send `/api/` to the backend, serve `/hosted/index.html` for every address that starts with `/@`, and serve the rest as files. Let it overwrite the `X-Forwarded-For` header with the visitor's address, because the rate limits trust it.

## 6. Sign in and add the button

1. Open your address and sign in with your email. Without email settings, the code is in the log: `docker compose logs backend`.
2. On the payout page, fill in your site and connect Stripe.
3. Set your contribution on the same page. The text says it goes to QuietJar, but on your own server it goes to your own Stripe platform account. 0% is the simple choice.
4. Add a goal, open the widget page and copy the code to your site. The code points to your own server.
5. In test mode, pay with the card number `4242 4242 4242 4242`. The donation should show up in the dashboard.

## Settings

Backend, in `apps/backend/.env`. Restart with `docker compose up -d` after a change.

| Variable | Needed | What it does |
| --- | --- | --- |
| `BUNNY_DATABASE_URL` | Yes | `file:/data/quietjar.db`, or the address of a libSQL database. The name comes from our own hosting; you do not need Bunny |
| `BUNNY_DATABASE_AUTH_TOKEN` | No | Token for a remote libSQL database |
| `BETTER_AUTH_SECRET` | Yes | Signs the login sessions |
| `PUBLIC_BACKEND_URL` | Yes | Address of the API |
| `PUBLIC_FRONTEND_URL` | Yes | Address of the website |
| `TRUSTED_ORIGINS` | No | Extra addresses that may sign in, separated by commas |
| `STRIPE_SECRET_KEY` | Yes | Stripe secret key of your platform |
| `STRIPE_PUBLISHABLE_KEY` | Yes | Stripe publishable key, passed on to the button |
| `STRIPE_WEBHOOK_SECRET` | Yes | Signing secret of the webhook |
| `SCALEWAY_ACCESS_KEY`, `SCALEWAY_SECRET_KEY`, `SCALEWAY_PROJECT_ID` | No | Email through Scaleway. Without them, emails only go to the log |
| `SCALEWAY_TEM_REGION` | No | Scaleway region, `fr-par` by default |
| `SMTP_FROM` | With email | Sender, such as `Donations <donate@example.com>`. This is not an SMTP setting, despite the name |
| `SUPPORT_EMAIL` | With email | Receives the dashboard's feedback form. Set it, because the default is our address |
| `BUNNY_API_KEY`, `BUNNY_S3_BUCKET` | No | bunny.net account key and storage zone, for photos on support pages and stored button images |
| `BUNNY_S3_ENDPOINT` | No | Storage address, when the automatic one is wrong |
| `UMAMI_BASE_URL`, `UMAMI_WEBSITE_ID` | No | Counts sign-ups in your own Umami |
| `KEILA_BASE_URL`, `KEILA_API_KEY`, `KEILA_FORM_ID` | No | Adds people who opt in to your Keila newsletter |
| `PORT` | No | Port of the backend, 3000 by default |

Website, in `apps/frontend/.env`. Build again after a change.

| Variable | Needed | What it does |
| --- | --- | --- |
| `PUBLIC_FRONTEND_URL` | Yes | Address of the website |
| `PUBLIC_API_URL` | Yes | Address of the API |
| `PUBLIC_WIDGET_URL` | No | Address of the button script, if you serve it from somewhere else |

## Updating

Make a [backup](#backups) first. Then get the list of versions, newest first:

```bash
git fetch --tags
git tag --sort=-v:refname
```

If there is a version newer than yours, switch to it and build again. Replace `<version>` with its name from the list:

```bash
git checkout <version>
bun install --frozen-lockfile
bun run build:frontend
docker compose up -d --build
```

The backend updates the database when it starts. There is no way back to an older database, other than your backup.

## Backups

Everything QuietJar stores itself is in the database file. Payments and payouts live in Stripe. Stop the backend for a moment so the copy is complete:

```bash
docker compose stop backend
docker compose run --rm --no-deps -T --entrypoint cat backend /data/quietjar.db > quietjar-backup.db
docker compose start backend
```

To restore:

```bash
docker compose stop backend
docker compose run --rm --no-deps -T --entrypoint sh backend -c 'rm -f /data/quietjar.db-*; cat > /data/quietjar.db' < quietjar-backup.db
docker compose start backend
```

Keep a copy of both `.env` files too, in a safe place.

## Limits and what is not supported

- **Anyone who can open your site can make an account.** There is no setting to close sign-ups. To keep strangers out, only allow sign-in from your own network. Put this inside the `handle /api/*` block of your `Caddyfile`, above `reverse_proxy`, with your own address:

  ```caddyfile
  @strangers {
  	path /api/auth/email-otp/* /api/auth/sign-in/* /api/auth/passkey/*
  	not remote_ip 203.0.113.7
  }
  respond @strangers 403
  ```

- **Your site includes our pages.** The homepage, articles, press page and legal pages are part of the build. They describe the service at quietjar.com, not yours. Replace the texts in `apps/frontend/src/content/legal` before other people use your copy.
- **Email only works through Scaleway.** There is no SMTP support. Without email, monthly supporters do not get the message with their cancel link, so turn off monthly giving on the widget page and the support page.
- **Photo uploads only work with bunny.net storage.** Without it, support pages work but have no photos, and button images are drawn again on each request.
- **Payments only work through Stripe**, in the countries on the payout page.
- **The Astro integration only works with quietjar.com.** Paste the code from your dashboard instead.
- **One backend only.** The rate limits are kept in memory, so do not run several copies.
- **The QuietJar name and logo are not part of the license.** If you change the code and let others use it, the AGPL-3.0 also asks you to offer them your source code.

We help with bugs through the [issue tracker](https://codefloe.com/Goodfolk.eu/quietjar/issues), but we cannot run your server for you.
