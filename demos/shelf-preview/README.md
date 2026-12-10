# `@lukurauha/shelf-preview`

Cloudflare Workers preview app used by [`.github/workflows/shelf-preview.yml`](../../.github/workflows/shelf-preview.yml) to publish a per-PR preview URL whenever `@lukurauha/shelf` changes.

## Requirements

- **Cloudflare Workers Paid plan**: the bundled EmDash + Astro Worker is ~5.6 MB gzipped, which exceeds the Free plan's 3 MB limit (Paid allows up to 10 MB).

## One-time Cloudflare setup

1. Create the shared preview D1 database and R2 bucket on Cloudflare:

   ```sh
   pnpm --filter @lukurauha/shelf-preview exec wrangler d1 create lukurauha-shelf-preview
   pnpm --filter @lukurauha/shelf-preview exec wrangler r2 bucket create lukurauha-shelf-preview-media
   ```

   Copy the `database_id` printed by `wrangler d1 create`.

2. Configure GitHub Actions repository and environment settings:
   - **Repository variables**:
     - `SHELF_PREVIEW_DEPLOY` = `true`
     - `SHELF_PREVIEW_D1_DATABASE_ID` = `<database_id from step 1>`
   - **Repository secrets**:
     - `CLOUDFLARE_ACCOUNT_ID`
     - `SHELF_PREVIEW_CLOUDFLARE_API_TOKEN` — a dedicated preview token with Workers Scripts Edit, D1 Edit, R2 Edit, and Workers KV Storage Edit (Astro's `SESSION` KV namespace is auto-provisioned by Wrangler on deploy). The workflow reads this secret instead of `CLOUDFLARE_API_TOKEN` and fails early if it is missing.

     Pull request code (scripts and dependencies) runs with `SHELF_PREVIEW_CLOUDFLARE_API_TOKEN`, so anyone who can push a branch to this repository can use it. Keep it separate from the production docs and blog tokens. Note that Cloudflare's Workers Scripts Edit permission applies to the whole account, so even a dedicated token can edit other Workers (such as the docs and blog Workers) in the same account; full isolation requires a separate Cloudflare account.

   - **Production environments**:
     - [`.github/workflows/docs-deploy.yml`](../../.github/workflows/docs-deploy.yml) runs in the `docs` GitHub Environment. Move the docs `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN` secrets into the `docs` environment, restrict its deployment branches to `main`, and delete the repository-level `CLOUDFLARE_API_TOKEN` so pull request workflows cannot read it.
     - [`.github/workflows/blog-deploy.yml`](../../.github/workflows/blog-deploy.yml) runs in the `blog` environment; restrict its deployment branches to `main` as well.

3. Run the **Shelf preview** workflow once via **Actions → Shelf preview → Run workflow** on `main` to create the base `lukurauha-shelf-preview` Worker.

4. Set the `PREVIEW_SETUP_KEY` secret on the base Worker to unlock first-admin setup. Generate a long random value (for example `openssl rand -base64 32`) and upload it with Wrangler:

   ```sh
   pnpm --filter @lukurauha/shelf-preview exec wrangler secret put PREVIEW_SETUP_KEY --name lukurauha-shelf-preview
   ```

   PR preview versions inherit Worker secrets.

5. Open `https://lukurauha-shelf-preview.<subdomain>.workers.dev/_emdash/admin/setup?setup_key=<key>` in a browser, create the initial admin account with a passkey, and publish sample books (EN / JA / FR) so every PR preview opens with populated bookshelf and reader pages.

   Keep the key out of shared chats and screenshots. After setup finishes, the key is no longer needed; leaving `PREVIEW_SETUP_KEY` set is harmless because EmDash refuses setup once completed.

## Notes

- **First-admin setup gate**: [`src/setup-gate.ts`](./src/setup-gate.ts) keeps setup closed so an unauthenticated visitor cannot claim the admin account after the first deploy. Every `/_emdash/api/setup*` request except `GET /_emdash/api/setup/status` returns `404` unless the request carries the `shelf_preview_setup` cookie matching `PREVIEW_SETUP_KEY`. Opening `/_emdash/admin/setup?setup_key=<key>` checks the key, sets `shelf_preview_setup` (`HttpOnly`, `Secure`, `SameSite=Strict`, `Path=/_emdash`, 1 hour), and redirects to the same page without `setup_key` in the URL; a wrong key returns `404`. If `PREVIEW_SETUP_KEY` is not set, setup fails closed.
- PR previews run `wrangler versions upload --preview-alias pr-<number>` and post/update a sticky PR comment with `https://pr-<number>-lukurauha-shelf-preview.<subdomain>.workers.dev`.
- Only same-repository non-Dependabot PRs deploy automatically; fork PRs and Dependabot PRs are skipped cleanly. `workflow_dispatch` is restricted to `main`.
- **Shared preview state**: all PR previews share the `lukurauha-shelf-preview` D1 database and R2 bucket. PR code can read and write that shared state, including the admin account data, and a PR that upgrades `emdash` or mutates sample books affects every preview; re-run `workflow_dispatch` on `main` or re-seed if needed.
- **Cron trigger**: [`wrangler.jsonc`](./wrangler.jsonc) runs a cron trigger every 15 minutes (`*/15 * * * *`).
- Guest reading (bookshelf, reader, themes, 390 px mobile layout, settings, locales) works immediately on every preview URL. Passkeys bind per origin, so signed-in flows require an account on that origin.
