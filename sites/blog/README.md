# @lukurauha/blog

The official lukurauha shelf blog, running on lukurauha shelf itself (Astro and EmDash on Cloudflare Workers with D1 and R2), mounted with `lukurauhaShelf({ basePath: "/blog" })`.

This workspace is private and is not published to npm.

## Local development

From the repository root (Node.js 24+ and pnpm):

```sh
pnpm install
pnpm build:packages
pnpm blog:dev
```

Open `http://localhost:4321/blog/` to view the shelf.

On the first run, open `http://localhost:4321/_emdash/admin` to finish EmDash setup. Setup applies `sites/blog/seed/seed.json`, which creates the **Posts** collection and loads the sample posts.

Local D1 and R2 state is stored in `sites/blog/.wrangler/` (git-ignored). Delete `sites/blog/.wrangler/` and run setup again to re-seed from scratch.

## Writing posts

Each blog post is an entry in the EmDash `books` collection, labelled **Posts** in the EmDash admin (read at `/blog/read/<slug>/`). Write and publish posts under **Posts** in `/_emdash/admin`, or import drafts from the shelf UI.

## Deployment

- **Worker and routes**: The Worker `lukurauha-shelf-blog` is served at `https://shelf.lukurauha.me/blog/` via two zone routes in `sites/blog/wrangler.jsonc`: `shelf.lukurauha.me/blog*` and `shelf.lukurauha.me/_emdash*` (zone `lukurauha.me`). Routes take precedence over the docs site's custom domain on the same hostname, so the docs site keeps serving everything else. `workers_dev` and `preview_urls` are off.
- **Storage**: Wrangler provisions the D1 database `lukurauha-shelf-blog`, the R2 bucket `lukurauha-shelf-blog-media`, and the `SESSION` KV namespace automatically on first deploy (no resource IDs in config).
- **Plan**: The Worker bundle is about 5.5 MB gzipped, so the account needs the Workers Paid plan (the free plan limit is 3 MB).
- **Shelf dependency**: The blog uses `@lukurauha/shelf` via `workspace:*`, so deploys always ship the Shelf code on `main` without an npm release.

## Access and owner gate

Admin access has two layers: Cloudflare Access in front, and an owner gate inside the Worker (`sites/blog/src/owner-gate.ts`, wired in `src/worker.ts`). Because the Worker enforces its own check, a loose Access policy still cannot let others in, and only the owner can reach `/_emdash/admin/setup` to claim the first admin account.

### Worker gate

- Every request under `/_emdash` except `/_emdash/api/media/file/*` and `/_emdash/api/media/asset/*` (images in posts) returns `404` unless it carries a valid Cloudflare Access JWT (`Cf-Access-Jwt-Assertion`, RS256, verified against the team's `/cdn-cgi/access/certs`, issuer, audience, and expiry) whose `email` is in `OWNER_EMAILS`.
- If any of `ACCESS_TEAM_DOMAIN`, `ACCESS_AUD`, or `OWNER_EMAILS` is missing, the gate fails closed (admin unreachable).
- Requests to `localhost` or `127.0.0.1` skip the gate so `pnpm blog:dev` works. `wrangler dev` (the `preview` script) uses the production hostname from the routes, so the admin is gated there too.

### Worker secrets

Never commit these values:

- `ACCESS_TEAM_DOMAIN`: Cloudflare Access team domain (e.g. `<team>.cloudflareaccess.com`)
- `ACCESS_AUD`: Application Audience (AUD) tag of the admin Access application
- `OWNER_EMAILS`: Comma-separated list of allowed owner emails

### Cloudflare Access setup

Create two self-hosted applications in the Cloudflare Zero Trust dashboard:

1. **Admin**: `shelf.lukurauha.me/_emdash` (path `_emdash`, which covers subpaths) with an **Allow** policy that includes only the owner's email. Copy this application's AUD tag into `ACCESS_AUD`.
2. **Public media**: `shelf.lukurauha.me/_emdash/api/media/file` and `shelf.lukurauha.me/_emdash/api/media/asset` with a **Bypass** policy for **Everyone** so post images stay public.

## Deploy workflow

`.github/workflows/blog-deploy.yml` (**Deploy blog**) runs on push to `main` touching `sites/blog/**`, `packages/shelf/**`, `pnpm-lock.yaml`, or the workflow, and on manual dispatch, only when the repository Actions variable `BLOG_DEPLOY` is `true`.

- **GitHub Environment**: `blog`, holding secrets `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_API_TOKEN`, `ACCESS_TEAM_DOMAIN`, `ACCESS_AUD`, and `OWNER_EMAILS`.
- **API token permissions** (use a token separate from the docs deploy token):
  - Account: Workers Scripts Edit, D1 Edit, Workers R2 Storage Edit, Workers KV Storage Edit
  - Zone (`lukurauha.me`): Workers Routes Edit, Zone Read
- **Steps**: Builds packages (`pnpm build:packages`) then `pnpm blog:build`, fails early if any gate secret is missing, and deploys with `wrangler deploy --secrets-file` so the three gate secrets are uploaded on every deploy.

## First launch

1. Set up the two Cloudflare Access applications.
2. Add the environment secrets to GitHub Environment `blog`.
3. Set repository Actions variable `BLOG_DEPLOY` to `true` and dispatch the **Deploy blog** workflow.
4. Open `https://shelf.lukurauha.me/_emdash/admin` as the owner and finish setup (applies the seed).
5. In plugin settings (`/_emdash/admin/plugins-manager/lukurauha-shelf/settings`), set the shelf heading and count text (e.g. `Blog` / `{count} posts`).

## Notes

- **No deploy to publish**: Post content lives in D1, so publishing posts needs no deploy.
- **No About/Privacy pages yet**: `cmsPages` is off, so there are no About or Privacy pages yet.
- **Locale visibility**: Only default-locale (English) posts appear on the shelf; Japanese translations are not listed and have no link from their English post yet, so readers reach them only by URL (`/blog/read/<slug>/`).
