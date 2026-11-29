# lukurauha-shelf

Turn long Markdown, text, and HTML into a quiet, paged reading shelf. Built with [Astro](https://astro.build/) and [EmDash](https://github.com/emdash-cms/emdash).

lukurauha (_reading peace_ in Finnish) ships as an Astro integration and EmDash plugin (`@lukurauha/shelf`) plus a standalone project scaffolder (`create-lukurauha-shelf`).

- **Server-first SSR**: Signed-in uploads and pasted text are converted and sanitized on the server, stored per user, and rendered as HTML on `/read/` without sending parser or sanitizer bundles to the browser.
- **Same account, every device**: Sign in on another browser to share your bookshelf and resume from your latest reading position.
- **Page-by-page reading**: CSS-column pagination puts one screen on view at a time (or a two-page spread on wide screens) with per-device controls for size, typeface, spacing, and paper tone.
- **Deterministic cloth covers**: Each book cover draws its spine groove and lit reading progress from the book title and ID.

## Quick start

Requires Node.js 24+ and pnpm.

```sh
pnpm create lukurauha-shelf my-shelf
cd my-shelf
pnpm install
pnpm dev
```

Or add `@lukurauha/shelf` to an existing Astro + EmDash project:

```sh
pnpm add @lukurauha/shelf
```

```js title="astro.config.mjs"
import node from "@astrojs/node";
import react from "@astrojs/react";
import lukurauhaShelf, { libraryPlugin } from "@lukurauha/shelf";
import { defineConfig } from "astro/config";
import emdash, { local } from "emdash/astro";
import { sqlite } from "emdash/db";

export default defineConfig({
	output: "server",
	adapter: node({ mode: "standalone" }),
	integrations: [
		react(),
		emdash({
			database: sqlite({ url: "file:./data.db" }),
			storage: local({ directory: "./uploads", baseUrl: "/_emdash/api/media/file" }),
			plugins: [libraryPlugin()],
			toolbar: false,
		}),
		lukurauhaShelf({
			customCss: ["./src/styles/custom.css"],
		}),
	],
});
```

1. During local development, open `http://localhost:4321/_emdash/api/setup/dev-bypass?redirect=/` to create a dev account and sign in.
2. Upload or paste `.md`, `.txt`, or `.html` (up to 900 KB per book, 500 books per user) to land directly on page one.
3. To invite others, open `/_emdash/admin` -> **Users -> Invite User** and assign the **Subscriber** role.

## Architecture

```text
Browser                                    Your lukurauha server (Astro + EmDash)
┌──────────────────────────────┐           ┌─────────────────────────────────────┐
│ SSR shelf & sanitized HTML   │ ◀──────   │ Astro SSR (/ · /read/ · /settings/) │
│ Reader (CSS columns pager)   │ progress  │ EmDash auth (passkey / OAuth)       │
│ Local display prefs (theme,  │ ───────▶  │ @lukurauha/shelf/plugin             │
│ size, typeface, spacing)     │ add/del   │  └ per-user plugin storage          │
└──────────────────────────────┘           └─────────────────────────────────────┘
```

- The EmDash native plugin lives in [`packages/shelf/src/plugin.ts`](packages/shelf/src/plugin.ts), mounted at `/_emdash/api/plugins/lukurauha-library/*` and scoped strictly by authenticated user ID (`${userId}:${bookId}`). Books never enter EmDash public collections or media storage.
- An Astro 7 Live Content Layer loader is exported from `@lukurauha/shelf/loader` (`shelfBooksLoader`).
- Documentation: [shelf.lukurauha.me](https://shelf.lukurauha.me/) (English) · [Japanese](https://shelf.lukurauha.me/ja/) · AI indexes: [`/llms.txt`](https://shelf.lukurauha.me/llms.txt) / [`/ja/llms.txt`](https://shelf.lukurauha.me/ja/llms.txt) · Offline copy in `node_modules/@lukurauha/shelf/docs/`.

## Monorepo development

```sh
pnpm install
pnpm dev        # Start demos/shelf demo app
pnpm verify     # Build packages, format:check, lint, knip, typecheck, unit/integration tests
pnpm test:e2e   # Run Playwright E2E tests
pnpm docs:dev   # Start docs site (shelf.lukurauha.me)
```

```text
packages/shelf/                  @lukurauha/shelf (Astro integration + EmDash plugin + bundled docs)
packages/create-lukurauha-shelf/ create-lukurauha-shelf (project scaffold CLI)
demos/shelf/                     Demo and E2E test app (private)
docs/                            shelf.lukurauha.me (Starlight + Workers Static Assets)
assets/brand/                    Logo SVG masters and usage rules
skills/                          Docs authoring skill (writing-lukurauha-docs)
e2e/                             Playwright end-to-end tests
```

## License

[MIT](LICENSE). The wordmark uses outlined paths set in Literata (SIL Open Font License 1.1).
