# GTM Bridge

The engine behind **GTM Agent OS**. It runs in **your own Cloudflare account**, holds **your own API keys** encrypted, runs your signals every minute, and sends LinkedIn, WhatsApp and Instagram steps inside safe daily limits.

One copy per company. Nothing is shared with anyone else: not your keys, not your leads, not your accounts.

## Deploy it (about 5 minutes)

You need a free Cloudflare account and a free GitHub account.

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/seguelaCedric/gtm-bridge)

1. Press the button. Cloudflare copies this project into your GitHub, creates its database and storage, and deploys it.
2. When it asks for **SETUP_CODE**, type a code only you know (at least 6 characters). If it does not ask, add it afterwards: Cloudflare, Workers, `gtm-bridge`, Settings, Variables and Secrets, add a secret named `SETUP_CODE`.
3. Note your engine's address, shown after the deploy. It looks like `https://gtm-bridge.<your-subdomain>.workers.dev`.

## Connect it to GTM Agent OS

1. In Claude, open **Settings**, then **Connectors**, then **Add custom connector**.
2. Name it exactly **GTM Bridge** and paste your engine's address followed by `/mcp`, for example `https://gtm-bridge.<your-subdomain>.workers.dev/mcp`.
3. Press **Connect**. On the sign-in page, enter your setup code.
4. Open your engine's address followed by `/keys` and paste your keys:
   - **QuickEnrich**: people and company search, verified emails and phones
   - **Unipile**: LinkedIn, WhatsApp and Instagram. Link your own accounts afterwards from Senders in the app
   - **Oxylabs** or **Apify**: web search and page reads for signals
   - **ElevenLabs** (optional): voice notes in your own voice
5. Open GTM Agent OS and press **Check again** in Get started.

Your keys are encrypted with a key that is created on first start and stays in your account. Test mode is on until you turn it off: it holds every message that is not addressed to someone on your test list.

## Teammates

Teammates connect to the same engine with a one-time invite code (Settings, Create an invite code, in the app) and link their own LinkedIn. Each person sends only from their own accounts.

## Updating

Your copy lives in your own GitHub. To take a new version, pull the changes from this repository into yours; Cloudflare redeploys on push.

## Local development

```sh
npm install
cp .dev.vars.example .dev.vars   # then set SETUP_CODE
npm run dev
```

## What is in here

- `src/index.js`: fills in the engine's address and its encryption key on first start, and stops with a clear page until `SETUP_CODE` is set.
- `src/engine.js`: the engine, version 1.5.1.
- `src/lib.js`: the sign-in (OAuth) layer Claude uses to connect.
- `wrangler.jsonc`: the database, the storage and the every-minute schedule.
