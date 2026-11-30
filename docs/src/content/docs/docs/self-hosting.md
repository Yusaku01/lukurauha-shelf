---
title: Self-hosting
description: Deploy lukurauha shelf on a Node.js server or Cloudflare Workers.
---

By default, lukurauha shelf runs on Node.js with SQLite (`data.db`) and local disk storage (`uploads/`). One server process is enough.

## Decide your URL before setup

Check two points before creating the first account:

- Passkeys bind to your domain. Finalize your public HTTPS URL before creating your first passkey; changing the domain later breaks sign-in with existing passkeys.
- If you plan to invite others, read [Inviting people](/docs/operating/) and update `/about` and `/privacy` ([Customizing](/docs/customizing/)) first.

## Deploy on Node.js

Start with your scaffolded project on a server that has Node.js 24+ and pnpm ([Getting started](/docs/getting-started/)).

1. Install dependencies and build the production bundle:

   ```sh
   pnpm install
   pnpm build
   ```

2. Behind a TLS-terminating reverse proxy, set `EMDASH_SITE_URL` so EmDash builds redirects and links with your public origin:

   ```sh
   export EMDASH_SITE_URL="https://example.com"
   ```

3. Start the built server:

   ```sh
   pnpm start
   ```

4. Open `/_emdash/admin` on your public URL and create the first administrator account.

Sign in on `/` and open a book to verify the deployment. See the [EmDash Node.js deployment guide](https://docs.emdashcms.com/deployment/nodejs/) for reverse-proxy and process-manager setup.

## Backups and migration

Persistent state in the default setup lives in two places:

| Data                                    | Path               |
| --------------------------------------- | ------------------ |
| Accounts, stored books, CMS pages       | `data.db` (SQLite) |
| Files uploaded through the EmDash admin | `uploads/`         |

Back up or move `data.db` and `uploads/` together.

## Deploy on Cloudflare

EmDash also runs on Cloudflare Workers with D1 and R2. Because `@lukurauha/shelf/plugin` is a native EmDash plugin, no `sandboxRunner` configuration is needed, and `lukurauhaShelf()` sets `vite.ssr.noExternal` automatically when `@astrojs/cloudflare` is present.

In `astro.config.mjs`, replace `@astrojs/node` with `@astrojs/cloudflare` and replace `sqlite()` and `local()` with `d1()` and `r2()` from `@emdash-cms/cloudflare`:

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

Remove the unused `sqlite` and `local` imports. Follow the [EmDash Cloudflare deployment guide](https://docs.emdashcms.com/deployment/cloudflare/) to install the packages and configure your D1 and R2 bindings.
