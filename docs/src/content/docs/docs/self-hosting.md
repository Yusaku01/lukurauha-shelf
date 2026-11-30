---
title: Self-hosting
description: Deploy on Node.js or Cloudflare Workers, back up data, and invite people.
---

By default, lukurauha shelf runs as a single Node.js process with SQLite (`data.db`) and local disk storage (`uploads/`).

:::caution
Passkeys bind to your domain. Finalize your public HTTPS URL before creating the first account; changing domains later breaks existing passkeys.
:::

## Deploy on Node.js

Start with a scaffolded project ([Getting started](/docs/getting-started/)) on a server with Node.js 24+ and pnpm.

1. Install dependencies and build:

   ```sh
   pnpm install
   pnpm build
   ```

2. Behind a TLS-terminating reverse proxy, set `EMDASH_SITE_URL` to your public origin, then start the server:

   ```sh
   export EMDASH_SITE_URL="https://example.com"
   pnpm start
   ```

3. Open `/_emdash/admin` on your public URL and create the first administrator account.

Sign in on `/` and open a book to verify. See the [EmDash Node.js guide](https://docs.emdashcms.com/deployment/nodejs/) for reverse-proxy and process-manager setup.

## Backups

Persistent state in the Node.js setup lives in `data.db` (accounts, stored books, CMS pages) and `uploads/` (admin media uploads). Back up or move both together.

## Deploy on Cloudflare

`@lukurauha/shelf/plugin` is a native EmDash plugin, so no `sandboxRunner` is needed, and `lukurauhaShelf()` configures `vite.ssr.noExternal` automatically when `@astrojs/cloudflare` is present.

In `astro.config.mjs`, swap the adapter, database, and storage, and remove unused `sqlite` and `local` imports:

```js title="astro.config.mjs" del={1,9,13-17} ins={2-3,10,18-19}
import node from "@astrojs/node";
import cloudflare from "@astrojs/cloudflare";
import { d1, r2 } from "@emdash-cms/cloudflare";
import lukurauhaShelf, { shelfPlugin } from "@lukurauha/shelf";

export default defineConfig({
	output: "server",
	// Keep trailingSlash, i18n, react(), and lukurauhaShelf() as configured
	adapter: node({ mode: "standalone" }),
	adapter: cloudflare(),
	integrations: [
		emdash({
			database: sqlite({ url: "file:./data.db" }),
			storage: local({
				directory: "./uploads",
				baseUrl: "/_emdash/api/media/file",
			}),
			database: d1({ binding: "DB" }),
			storage: r2({ binding: "MEDIA" }),
			plugins: [shelfPlugin()],
			toolbar: false,
		}),
		lukurauhaShelf(),
	],
});
```

Follow the [EmDash Cloudflare guide](https://docs.emdashcms.com/deployment/cloudflare/) to install the packages and configure D1 and R2 bindings.

## Invite people

Accounts are invite-only. Before inviting others, open `/_emdash/admin` → **Pages** and update `about` and `privacy` (English and Japanese versions are seeded) to state who runs the server and how to contact them, that the operator has database access to stored books, your backup policy, and what happens on shutdown.

1. Open `/_emdash/admin` → **Users** → **Invite User**.
2. Enter the invitee's email address and change **Role** from **Author** to **Subscriber**.
3. Select **Send Invite**. Without an email provider, EmDash shows a one-time invite URL (valid 7 days) to copy and share.

The invitee opens the link, registers a passkey, and goes to `/` to use their shelf. Tell them beforehand that the server operator can technically read stored books ([Data and storage](/docs/data/)).
