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

2. Configure GitHub Actions repository settings:
   - **Variables**:
     - `SHELF_PREVIEW_DEPLOY` = `true`
     - `SHELF_PREVIEW_D1_DATABASE_ID` = `<database_id from step 1>`
   - **Secrets** (reuses the same secret names as `docs-deploy.yml`; consider a dedicated token scoped to this account):
     - `CLOUDFLARE_ACCOUNT_ID`
     - `CLOUDFLARE_API_TOKEN` (needs Workers Scripts Edit, D1 Edit, R2 Edit, and Workers KV Storage Edit — Astro's `SESSION` KV namespace is auto-provisioned by Wrangler on deploy)

3. Run the **Shelf preview** workflow once via **Actions → Shelf preview → Run workflow** on `main` to create the base `lukurauha-shelf-preview` Worker.

4. Open the base Worker URL (`https://lukurauha-shelf-preview.<subdomain>.workers.dev/_emdash/admin`), create the initial admin account, and publish sample books (e.g. EN / JA / FR) so every PR preview opens with populated bookshelf and reader pages.

## Notes

- PR previews run `wrangler versions upload --preview-alias pr-<number>` and post/update a sticky PR comment with `https://pr-<number>-lukurauha-shelf-preview.<subdomain>.workers.dev`.
- Only same-repository non-Dependabot PRs deploy automatically; fork PRs and Dependabot PRs are skipped cleanly. `workflow_dispatch` is restricted to `main`.
- **Shared preview state**: all PR previews share the `lukurauha-shelf-preview` D1 database and R2 bucket. A PR that upgrades `emdash` or mutates sample books affects that shared database; re-run `workflow_dispatch` on `main` or re-seed if needed.
- Guest reading (bookshelf, reader, themes, 390 px mobile layout, settings, locales) works immediately on every preview URL. Passkeys bind per origin, so signed-in flows require an account on that origin.
