---
title: Put it online
description: Deploy lukurauha shelf privately on Cloudflare Workers or Node.js, create the first admin account, back up data, and invite people.
---

Deploying lukurauha shelf puts your EmDash server on an HTTPS URL so you can open your shelf from any device and invite others.

:::caution
Passkeys bind to the hostname of `EMDASH_SITE_URL`. Decide your final public HTTPS URL before creating the first admin account; changing domains later breaks existing passkeys.
:::

## Keep your shelf private (recommended)

EmDash accounts are invite-only, and putting an authentication gate in front of your server prevents anyone outside your policy from reaching `/` or `/_emdash/admin`.

### On Cloudflare Workers

Put [Cloudflare Access](https://developers.cloudflare.com/workers/configuration/cloudflare-access/) in front of the Worker as an outer gate ahead of EmDash passkey sign-in:

1. Deploy the Worker first with `"workers_dev": false` and `"preview_urls": false` in `wrangler.jsonc`, and keep R2 public access disabled.
2. Create a Cloudflare Access application and policy for your Worker hostname (or custom domain) allowing only your email address (and any invitees' email addresses).
3. Enable `workers_dev` (or attach your custom domain) and deploy again.
4. Check that an unauthenticated request to your URL returns `302` redirecting to `cloudflareaccess.com`.

Keep these three points in mind when using Cloudflare Access as an outer gate:

- Readers sign in twice: first through Cloudflare Access, then with their EmDash passkey.
- Every person you invite must also be added to the Cloudflare Access policy, or they cannot open the invite URL.
- If a Cloudflare Access session expires while someone is reading, saving the reading position can fail until the page is reloaded and Access re-authenticates.

EmDash also includes an `access()` auth provider, which is not recommended for lukurauha shelf: it only verifies requests under `/_emdash` and defaults new accounts to the `Author` role.

### On Node.js

Put an authenticating reverse proxy (such as Cloudflare Access, Tailscale, or authentication on your TLS reverse proxy) in front of the Node.js server. See the [EmDash Node.js guide](https://docs.emdashcms.com/deployment/nodejs/) for reverse-proxy setup.

## Choose a host

Choose **Cloudflare Workers** if you want managed hosting with D1, R2, and Cloudflare Access in one place; choose **Node.js** if you already manage a server or container and prefer a single process with SQLite (`data.db`) and local disk storage (`uploads/`).

## Deploy on Cloudflare Workers

`@lukurauha/shelf/plugin` is a native EmDash plugin, so no `sandboxRunner` is needed, and `lukurauhaShelf()` configures `vite.ssr.noExternal` automatically when `@astrojs/cloudflare` is present.

In `astro.config.mjs`, replace the Node.js adapter, SQLite database, and local storage with `@astrojs/cloudflare`, `d1`, and `r2`, and remove the unused `sqlite` and `local` imports:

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

Add `src/worker.ts` to re-export EmDash's Worker, which also handles scheduled (cron) maintenance:

```ts title="src/worker.ts"
export { default } from "@emdash-cms/cloudflare/worker";
```

Then add `wrangler.jsonc`. shelf requires `DB`, `MEDIA`, and a cron trigger. Leave out `worker_loaders` (`LOADER`), which only sandboxed plugins use. The `EMDASH_ROOMS` Durable Object from the EmDash template is optional: without it, the admin editor runs in single-editor mode. `@astrojs/cloudflare` automatically adds a `SESSION` KV namespace binding for Astro sessions, and `wrangler deploy` provisions it for you (or you can bind an existing KV namespace as `SESSION`).

```jsonc title="wrangler.jsonc"
{
	"name": "my-shelf",
	"main": "./src/worker.ts",
	"compatibility_date": "2026-02-24",
	"compatibility_flags": ["nodejs_compat"],
	"workers_dev": false,
	"preview_urls": false,
	"vars": {
		"EMDASH_SITE_URL": "https://example.com",
	},
	"d1_databases": [{ "binding": "DB", "database_name": "my-shelf" }],
	"r2_buckets": [{ "binding": "MEDIA", "bucket_name": "my-shelf-media" }],
	"triggers": { "crons": ["* * * * *"] },
}
```

Replace `https://example.com` with your production HTTPS URL. On Cloudflare Workers, EmDash falls back to the request hostname if `EMDASH_SITE_URL` is omitted, but setting `vars.EMDASH_SITE_URL` makes the passkey origin explicit.

In `package.json`, replace the Node.js `start` script with `"deploy": "astro build && wrangler deploy"` and set `"preview": "wrangler dev"`. Run deployments with `pnpm run deploy`: plain `pnpm deploy` invokes pnpm's built-in workspace command and ignores your script.

Because `vars.EMDASH_SITE_URL` also applies to local `pnpm dev` (which prevents passkey registration on `localhost`), override it locally in `.dev.vars` and keep `.dev.vars` out of git:

```sh title=".dev.vars"
EMDASH_SITE_URL=http://localhost:4321
```

See the [EmDash Cloudflare guide](https://docs.emdashcms.com/deployment/cloudflare/) for provisioning D1 and R2 and for the remaining options. If you are protecting the Worker with Cloudflare Access, create the Access policy before setting `"workers_dev": true` or attaching your custom domain.

## Deploy on Node.js

Start with your scaffolded project ([Run locally](/docs/getting-started/)) on a server with Node.js 24+ and pnpm.

1. Install dependencies and build:

   ```sh
   pnpm install
   pnpm build
   ```

2. Set `EMDASH_SITE_URL` to your public HTTPS origin (or set `siteUrl` in `astro.config.mjs`) and start the server. `EMDASH_SITE_URL` is required for production setup on Node.js; without it, setup fails with `SITE_URL_REQUIRED` (HTTP 500).

   ```sh
   export EMDASH_SITE_URL="https://example.com"
   pnpm start
   ```

See the [EmDash Node.js guide](https://docs.emdashcms.com/deployment/nodejs/) for TLS reverse-proxy and process-manager setup.

## Create the first admin account

Once your production URL is live and protected:

1. Open `/_emdash/admin` on your public HTTPS URL. On a fresh database, EmDash redirects to `/_emdash/admin/setup`.
2. On step 1 (**Site**), confirm the site title and keep **Sample content** selected so the English and Japanese `/about` and `/privacy` pages are seeded.
3. On step 2 (**Account**), enter your name and email address.
4. On step 3 (**Sign In**), register a passkey bound to your domain.

![EmDash setup wizard step 1 showing Site Title, Tagline, and Sample content selected](../../../assets/screenshots/en/setup-wizard.png)

## Verify your deployment

1. Open `/` on your production URL, select **Sign in to open your shelf** (which opens `/_emdash/admin/login?redirect=/`), and sign in with your passkey.
2. Add a file or paste text, confirm page one opens, and turn a page so your reading position is saved.
3. Open the same URL in another browser or on your phone, sign in with the same account, and confirm the book and reading position appear on `/`.

## Backups

- **Cloudflare Workers**: Accounts, stored books, and CMS pages live in D1; admin media uploads live in R2. Export D1 to a private directory outside your repository (the dump contains account data and book text), and back up the R2 bucket separately:

  ```sh
  pnpm wrangler d1 export my-shelf --remote --output=/path/to/private-backups/shelf.sql
  ```

  Switching from local Node.js does not copy `data.db` or `uploads/` into D1 and R2.

- **Node.js**: Persistent state lives in `data.db` (accounts, stored books, CMS pages) and `uploads/` (admin media uploads). Back up or move both together.

## Invite people

Accounts are invite-only. Before inviting anyone:

- Open `/_emdash/admin` → **Pages** (under Content) and update `about` and `privacy` (both English and Japanese entries are seeded) to state who runs the server, how to contact them, that the operator has database access to stored books, your backup policy, and what happens on shutdown.
- If Cloudflare Access protects the server, add the invitee's email address to your Access policy first; otherwise they cannot open the invite URL.

Then send the invite:

1. Open `/_emdash/admin` → **Users** → **Invite User**.
2. Enter the invitee's email address and change **Role** from **Author** to **Subscriber**.
3. Select **Send Invite**. Without an email provider configured, EmDash shows a one-time invite URL (valid for 7 days) to copy and share.

![EmDash Invite User dialog with email filled and Role set to Subscriber](../../../assets/screenshots/en/admin-invite-user.png)

The invitee opens the URL, registers a passkey, and opens `/` to use their shelf. On return visits, they select **Sign in to open your shelf** (`/_emdash/admin/login?redirect=/`) and sign in with their passkey. Tell them beforehand that the server operator can technically read stored books ([Data and storage](/docs/data/)).
