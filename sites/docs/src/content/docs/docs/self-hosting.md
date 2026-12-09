---
title: Self-hosting
description: Deploy on Node.js or Cloudflare Workers, back up data, restrict access, and invite people.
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

3. Open `/_emdash/admin` on your public HTTPS URL and create the first administrator account (`dev-bypass` is disabled in production builds).

Sign in on `/`, add a book, and publish it from the reader, **Your drafts**, or `/_emdash/admin` to verify. Published books are readable by anyone who can reach the server without signing in; if a Node.js server should stay private, put reverse-proxy authentication or a private network in front of it. See the [EmDash Node.js guide](https://docs.emdashcms.com/deployment/nodejs/) for reverse-proxy and process-manager setup.

## Backups

Persistent state in the Node.js setup lives in `data.db` (accounts, EmDash collections including books and pages, and reading progress) and `uploads/` (admin media uploads). Back up or move both together.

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

Install the Cloudflare packages and remove `@astrojs/node`:

```sh
pnpm add @astrojs/cloudflare @emdash-cms/cloudflare kysely
pnpm add -D wrangler @cloudflare/workers-types
pnpm remove @astrojs/node
```

If pnpm reports ignored build scripts for `esbuild` or `workerd`, allow them (for example under `allowBuilds` in `pnpm-workspace.yaml`); Wrangler needs both.

Add the Worker entry point. It re-exports EmDash's Worker, which also handles the scheduled (cron) maintenance:

```ts title="src/worker.ts"
export { default } from "@emdash-cms/cloudflare/worker";
```

Then add `wrangler.jsonc`. shelf needs `DB`, `MEDIA`, and a cron trigger. Leave out `worker_loaders` (`LOADER`), which only sandboxed plugins use. The `EMDASH_ROOMS` Durable Object from the EmDash template is optional: without it, the admin editor works in single-editor mode.

```jsonc title="wrangler.jsonc"
{
	"name": "my-shelf",
	"main": "./src/worker.ts",
	"compatibility_date": "2026-02-24",
	"compatibility_flags": ["nodejs_compat"],
	"d1_databases": [{ "binding": "DB", "database_name": "my-shelf" }],
	"r2_buckets": [{ "binding": "MEDIA", "bucket_name": "my-shelf-media" }],
	"triggers": { "crons": ["* * * * *"] },
}
```

In `package.json`, replace the Node.js `start` script with a deploy script such as `"deploy": "astro build && wrangler deploy"`, and set `"preview": "wrangler dev"`. Run it as `pnpm run deploy`: plain `pnpm deploy` is pnpm's built-in workspace command and ignores your script.

If you set `EMDASH_SITE_URL` under `vars` in `wrangler.jsonc`, local `pnpm dev` uses it too, and passkeys cannot be registered on `localhost`. Override it for local development in `.dev.vars` (keep that file out of git):

```sh title=".dev.vars"
EMDASH_SITE_URL=http://localhost:4321
```

See the [EmDash Cloudflare guide](https://docs.emdashcms.com/deployment/cloudflare/) for provisioning D1 and R2 and for the remaining options.

### Keep a Cloudflare server private

Published books are readable by anyone who can reach the server without signing in, and drafts are not a private-publishing feature (see [Data and storage](/docs/data/#books-and-visibility)). To limit the whole site (published books included) to specific people, put [Cloudflare Access](https://developers.cloudflare.com/workers/configuration/cloudflare-access/) in front of the Worker. Deploy first with `"workers_dev": false` and `"preview_urls": false`, create the Access policy for the hostname, and only then enable `workers_dev` (or attach your domain). Keep R2 public access off.

### Backups on Cloudflare

Accounts, EmDash collections (books and pages), and reading progress live in D1; admin media uploads live in R2. Export D1 to a private location outside the repository (the dump contains account data and content), and copy the R2 bucket separately:

```sh
pnpm wrangler d1 export my-shelf --remote --output=/path/to/private-backups/shelf.sql
```

Switching from Node.js does not copy `data.db` or `uploads/` into D1 and R2.

## Invite people

Published books can be read without an account. Invite people when they need to sync reading position across devices or add and edit books.

Before inviting others, open `/_emdash/admin` → **Pages** and update `about` and `privacy` (English, Japanese, and French versions are seeded) to state who runs the server and how to contact them, how visibility and roles work, your backup policy, and what happens on shutdown.

Pick the **Role** based on what the person should be able to do — for example **Subscriber** to sync reading position across devices, or **Author** to add and publish their own books (see the full role table in [Data and storage](/docs/data/#books-and-visibility)).

1. Open `/_emdash/admin` → **Users** → **Invite User**.
2. Enter the invitee's email address and choose the **Role**.
3. Select **Send Invite**. Without an email provider, EmDash shows a one-time invite URL (valid 7 days) to copy and share.

The invitee opens the link, registers a passkey, and signs in on `/`. Remind them that published books are visible to anyone who can reach the server, EmDash roles apply site-wide, and draft preview links should be handled carefully ([Data and storage](/docs/data/)).
