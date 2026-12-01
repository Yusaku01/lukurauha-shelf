# lukurauha-shelf — notes for coding agents

- UI invariants ([README.md](README.md)): keep "page one first" (no confirmation screens before reading), one primary action per screen, and colours/type/motion in `packages/shelf/src/styles/tokens.css`. Check light/dark themes, 390 px width, keyboard page turning, and `prefers-reduced-motion`.
- Workspace: `packages/shelf` (`@lukurauha/shelf`: Astro integration, EmDash native plugin, routes, components, styles, canonical `seed/seed.json`, synced `docs/`), `packages/create-lukurauha-shelf` (zero-dependency scaffolder CLI), `demos/shelf` (local dev and E2E app), `docs` (`shelf.lukurauha.me` Starlight site on Cloudflare Workers Static Assets + `llms*.txt`), `assets/brand` (SVG masters and brand rules).
- Architecture & security invariants:
  - Books live as entries in an EmDash collection (`books` by default, configurable via `collection` and `fields` options). The reader serves Portable Text at `/read/<slug>/` via EmDash's `<PortableText>` and honors EmDash preview tokens for drafts.
  - The EmDash native plugin (`lukurauha-shelf`) stores only per-reader reading progress (`${userId}:${entryId}` → `progress`, `openedAt`). NEVER put reading progress or other per-reader state in EmDash collections or `emdash.storage` media (`/_emdash/api/media/file/[...key]` serves arbitrary non-`backups/`/`transfers/` keys without auth).
  - Shelf import converts `.md` and `.txt` in the browser via `emdash/client` (`markdownToPortableText`, plain text split into paragraph blocks) and creates drafts through EmDash's content API; EmDash validates and renders Portable Text.
  - Astro scoped `<style>` does not reach nodes across component boundaries unless `:global(...)` or imported CSS is used.
  - UI defaults to `"en"` with a `"ja"` switch stored in `lukurauha-locale` and `emdash-locale` cookies.
- Code style: **no code comments anywhere in the repository.** Express intent through design, architecture, module boundaries, and naming instead; comments tend to become excuses that justify an implementation, and deciding which ones are truly essential is hard. Reserve prose for things meant to be read: docs, READMEs, UI copy, changesets, and public API type docs surfaced in editors (such as option JSDoc in `packages/shelf/src/options.ts`).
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
