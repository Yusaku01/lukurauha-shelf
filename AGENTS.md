# lukurauha-shelf — notes for coding agents

- UI invariants ([README.md](README.md)): keep "page one first" (no confirmation screens before reading), one primary action per screen, and colours/type/motion in `packages/shelf/src/styles/tokens.css`. Check light/dark themes, 390 px width, keyboard page turning, and `prefers-reduced-motion`.
- Workspace: `packages/shelf` (`@lukurauha/shelf`: Astro integration, EmDash native plugin, Live Content Layer loader, routes, components, styles, canonical `seed/seed.json`, synced `docs/`), `packages/create-lukurauha-shelf` (zero-dependency scaffolder CLI), `demos/shelf` (local dev and E2E app), `docs` (`shelf.lukurauha.me` Starlight site on Cloudflare Workers Static Assets + `llms*.txt`), `assets/brand` (SVG masters and brand rules).
- Architecture & security invariants:
  - Full server-first SSR: books live per authenticated user (`${userId}:${bookId}`) in EmDash plugin storage (`lukurauha-shelf`). NEVER put books in EmDash public collections or `emdash.storage` media (`/_emdash/api/media/file/[...key]` serves arbitrary non-`backups/`/`transfers/` keys without auth).
  - Markdown/text/HTML conversion and sanitization (`marked` + `sanitize-html`) run strictly on the server. NEVER import `convert.ts` into client `<script>` blocks (only `client-meta.ts` is client-safe).
  - Astro scoped `<style>` does not reach nodes across component boundaries unless `:global(...)` or imported CSS is used.
  - UI defaults to `"en"` with a `"ja"` switch stored in `lukurauha-locale` and `emdash-locale` cookies.
- Verification from repo root (Node.js 24+, pnpm):
  - `pnpm build:packages` — build packages (required before `pnpm dev` or `pnpm test:e2e` on a fresh checkout).
  - `pnpm sync:docs` — sync `packages/shelf/docs/`, `seed.json`, and `DEFAULT_SHELF_VERSION`.
  - `pnpm verify` — build packages and run `format:check`, `lint` (`oxlint --type-aware --deny-warnings`), `knip`, `check`, and `test`.
  - `pnpm build` / `pnpm docs:build` / `pnpm test:e2e` — build demo, build docs site, run Playwright against `demos/shelf` on an isolated SQLite DB.
- Japanese docs: follow `skills/writing-lukurauha-docs` (also linked from `.claude/skills` and `.agents/skills`).
- Changesets ([.changeset/README.md](.changeset/README.md)), every time you finish a change:
  1. Changed anything shipped by `packages/shelf` or `packages/create-lukurauha-shelf` (excluding tests, `README.md`, `CHANGELOG.md`, generated `packages/shelf/docs/`, and `devDependencies`) → add `.changeset/<short-name>.md` in the same commit, or CI's **Changeset** check fails.
  2. Pick the bump from `.changeset/README.md` (fix → `patch`, feature → `minor`, breaking → `major`, or `minor` below 1.0). Never `major` below 1.0, never edit `version` by hand, and get explicit user OK before any breaking or default change.
  3. Write with `skills/writing-changesets`: user-facing, present tense, with a migration section for breaking or default changes.
  4. No release needed → skip the changeset, say so in the PR description, and add the `no-changeset` label.
