# lukurauha-shelf — notes for coding agents

- Product intent and UI invariants: [README.md](README.md). Keep "page one first" (no confirmation screens before reading), one primary action per screen, colours/type/motion in `packages/shelf/src/styles/tokens.css`, and check light/dark themes, 390 px width, keyboard page turning, and `prefers-reduced-motion`.
- Monorepo layout:
  - `packages/shelf` (`@lukurauha/shelf`): published npm package bundling the Astro integration (`src/index.ts`), EmDash native plugin (`src/plugin.ts`, Block Kit admin page in `src/admin-page.ts`), Live Content Layer loader (`src/loader.ts`), routes (`src/routes/*`), components, styles, canonical `seed/seed.json`, and synced user `docs/`.
  - `packages/create-lukurauha-shelf` (`create-lukurauha-shelf`): zero-dependency CLI scaffolding an Astro + EmDash project using `@lukurauha/shelf`.
  - `demos/shelf` (`@lukurauha/shelf-demo`, private): thin demo app wired directly to `@lukurauha/shelf` for local dev and E2E tests.
  - `docs` (`@lukurauha/docs`, private): `shelf.lukurauha.me` Starlight site deployed to Cloudflare Workers Static Assets (`docs/wrangler.jsonc`), with `docs/src/route-middleware.ts` (OGP images from `docs/public/og/` and 404 `noindex`), `docs/public/robots.txt`, `docs/public/_redirects`, and `/llms.txt`, `/llms-full.txt`, `/ja/llms.txt`, `/ja/llms-full.txt`.
  - `assets/brand`: logo SVG masters and brand rules.
- Architecture & security invariants:
  - Full server-first SSR: books live per authenticated user (`${userId}:${bookId}`) in EmDash plugin storage (`lukurauha-shelf`). NEVER put books in EmDash public collections or `emdash.storage` media (`/_emdash/api/media/file/[...key]` serves arbitrary non-`backups/`/`transfers/` keys without auth).
  - Markdown/text/HTML conversion and sanitization (`marked` + `sanitize-html`) run strictly on the server. NEVER import `convert.ts` into client `<script>` blocks (only `client-meta.ts` is client-safe).
  - Client scripts that touch SSR/dynamic nodes or styling must coordinate cleanly; Astro scoped `<style>` does not reach nodes across component boundaries unless `:global(...)` or imported CSS is used.
  - UI defaults to English (`defaultLocale: "en"`) with a Japanese switch stored in `lukurauha-locale` and `emdash-locale` cookies.
- Verification from the repo root (Node.js 24+, pnpm):
  - `pnpm build:packages` builds `@lukurauha/shelf` and `create-lukurauha-shelf` (required before `pnpm dev` or `pnpm test:e2e` on a fresh checkout).
  - `pnpm sync:docs` syncs `packages/shelf/docs/`, `seed.json` (`demos/shelf` and `packages/create-lukurauha-shelf/template`), and `DEFAULT_SHELF_VERSION`.
  - `pnpm verify` builds packages and runs `format:check` (`oxfmt --check`), `lint` (`oxlint --type-aware --deny-warnings`), `knip`, `check`, and `test`.
  - `pnpm build` builds packages and `demos/shelf`. `pnpm docs:build` builds the docs site including `llms.txt` and `llms-full.txt`.
  - `pnpm test:e2e` runs Playwright tests against `demos/shelf` on an isolated SQLite DB.
- CI & automation: `.github/workflows/ci.yml` (`changeset`, `verify`, `build`, `e2e`), `docs-deploy.yml`, `release.yml`, and `.github/dependabot.yml` (grouped updates, skips `@types/node` and `typescript` majors; respects `minimumReleaseAge: 1440` in `pnpm-workspace.yaml`).
- Japanese docs: follow `skills/writing-lukurauha-docs` (also linked from `.claude/skills` and `.agents/skills`).
- Releases: managed with Changesets and `.github/workflows/release.yml`. Rules: [.changeset/README.md](.changeset/README.md).
- Changesets, every time you finish a change (do not wait to be asked):
  1. If you changed anything a published package ships (`packages/shelf` or `packages/create-lukurauha-shelf`, excluding tests, `README.md`, `CHANGELOG.md`, generated `packages/shelf/docs/`, and `devDependencies`), add `.changeset/<short-name>.md` in the same commit. CI's **Changeset** check (`scripts/check-changeset.mjs`) fails otherwise.
  2. Pick the bump from the table in `.changeset/README.md` (same as Astro and EmDash: fix → `patch`, feature → `minor`, breaking → `major`, or `minor` below 1.0). Never `major` below 1.0, and never edit `version` by hand. A breaking or default change needs the user's explicit OK before you write it.
  3. Write it with the `writing-changesets` skill: user-facing, present tense, a migration section for breaking or default changes.
  4. If the change needs no release, add no changeset and say so in the PR description; the PR needs the `no-changeset` label.
