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

## Deployment and notes

- **Not deployed yet**: there is no live deployment for this workspace yet. Serving it at `https://shelf.lukurauha.me/blog/` will require routing both `/blog*` and `/_emdash*` on `shelf.lukurauha.me` to this Worker because EmDash's admin and API live at `/_emdash`.
- **No About/Privacy pages yet**: `cmsPages` is off because of the `/blog` base path, so there are no About or Privacy pages yet.
