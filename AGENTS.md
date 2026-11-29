# lukurauha-shelf — notes for coding agents

- Product intent and UI invariants: [README.md](README.md). Keep "page one first" (no confirmation screens before reading), one primary action per screen, colours/type/motion in `packages/shelf/src/styles/tokens.css`, and check light/dark themes, 390 px width, keyboard page turning, and `prefers-reduced-motion`.
- Monorepo layout:
  - `packages/shelf` (`@lukurauha/shelf`): the public npm package bundling the Astro integration (`src/index.ts`), EmDash native plugin (`src/plugin.ts`), Live Content Layer loader (`src/loader.ts`), routes (`src/routes/*`), components, styles, canonical `seed/seed.json`, and synced user `docs/`.
  - `packages/create-lukurauha-shelf` (`create-lukurauha-shelf`): zero-dependency CLI scaffolding an Astro + EmDash project using `@lukurauha/shelf`.
  - `demos/shelf` (`@lukurauha/shelf-demo`, private): thin demo app wired directly to `@lukurauha/shelf` for local dev and E2E tests.
  - `docs` (`@lukurauha/docs`, private): `shelf.lukurauha.me` Starlight site deployed to Cloudflare Workers Static Assets (`docs/wrangler.jsonc`), also emitting `/llms.txt` and `/llms-full.txt`.
  - `assets/brand`: logo SVG masters and brand rules.
- Architecture & security invariants:
  - Full server-first SSR: books live per authenticated user (`${userId}:${bookId}`) in EmDash plugin storage (`lukurauha-library`). NEVER put books in EmDash public collections or `emdash.storage` media (`/_emdash/api/media/file/[...key]` serves arbitrary non-`backups/`/`transfers/` keys without auth).
  - Markdown/text/HTML conversion and sanitization (`marked` + `sanitize-html`) run strictly on the server. NEVER import `convert.ts` into client `<script>` blocks (only `client-meta.ts` is client-safe).
  - Client scripts that touch SSR/dynamic nodes or styling must coordinate cleanly; remember Astro scoped `<style>` does not reach nodes rendered across component boundaries unless `:global(...)` or imported CSS is used.
- Verification from the repo root:
  - `pnpm sync:docs` syncs `packages/shelf/docs/`, `seed.json`, and `DEFAULT_SHELF_VERSION`.
  - `pnpm verify` builds packages and runs `format:check`, `lint` (`oxlint --type-aware --deny-warnings`), `knip`, `check`, and `test`.
  - `pnpm build` builds packages and `demos/shelf`. `pnpm docs:build` builds the docs site including `llms.txt` and `llms-full.txt`.
  - `pnpm test:e2e` runs Playwright tests against `demos/shelf` on an isolated SQLite DB.
- Japanese docs: follow `skills/writing-lukurauha-docs` (also linked from `.claude/skills` and `.agents/skills`).
- Releases: managed with Changesets (`pnpm changeset`) and `.github/workflows/release.yml`.
