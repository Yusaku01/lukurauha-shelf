---
title: Getting started
description: Create a lukurauha shelf project locally or add @lukurauha/shelf to an existing Astro + EmDash site.
---

Requires Node.js 24+ and pnpm.

## Create a new project

1. Scaffold a SQLite-backed Astro + EmDash project and start the dev server (pass `--title "My Shelf"` for a custom title, or `-y` to skip prompts):

   ```sh
   pnpm create lukurauha-shelf my-shelf
   cd my-shelf
   pnpm install
   pnpm dev
   ```

2. Open `http://localhost:4321/_emdash/api/setup/dev-bypass?redirect=/`. This creates the dev account, applies `seed/seed.json` (creating the `books` collection and `/about` and `/privacy` pages), signs you in, and opens `/`.
3. Add a `.md` or `.txt` file, paste text, or select **Write in the EmDash editor**. Page one opens right away as a draft; select **Publish** in the top bar (or select **Shelf** to see it under **Your drafts**, then open `…` → **Publish to the shelf**) so it appears on the public shelf.

| Command      | Purpose                                               |
| ------------ | ----------------------------------------------------- |
| `pnpm dev`   | Start the development server                          |
| `pnpm build` | Build the Node.js standalone server                   |
| `pnpm start` | Run the built server (`node ./dist/server/entry.mjs`) |
| `pnpm check` | Run Astro type checks                                 |

## Add to an existing Astro + EmDash site

Requires Astro 7+, EmDash 1.6+, `@astrojs/react` 7+, and React 19+.

1. Install the package:

   ```sh
   pnpm add @lukurauha/shelf
   ```

2. Add `shelfPlugin()` and `lukurauhaShelf()` to `astro.config.mjs`. Set `basePath` to mount under a sub-path, or set `collection` and `fields` to read an existing EmDash collection (see [Customizing](/docs/customizing/)).

   ```js title="astro.config.mjs" ins={3,14,16-18}
   import react from "@astrojs/react";
   import { defineConfig } from "astro/config";
   import lukurauhaShelf, { shelfPlugin } from "@lukurauha/shelf";
   import emdash, { local } from "emdash/astro";
   import { sqlite } from "emdash/db";

   export default defineConfig({
   	output: "server",
   	integrations: [
   		react(),
   		emdash({
   			database: sqlite({ url: "file:./data.db" }),
   			storage: local({ directory: "./uploads", baseUrl: "/_emdash/api/media/file" }),
   			plugins: [shelfPlugin()],
   		}),
   		lukurauhaShelf({
   			basePath: "/shelf",
   		}),
   	],
   });
   ```

3. Keep EmDash's standard `_emdash` collection in `src/live.config.ts` (no shelf-specific loader is needed):

   ```ts title="src/live.config.ts"
   import { defineLiveCollection } from "astro:content";
   import { emdashLoader } from "emdash/runtime";

   export const collections = {
   	_emdash: defineLiveCollection({ loader: emdashLoader() }),
   };
   ```

4. Make sure the configured collection exists in EmDash (`books` by default). Create it in `/_emdash/admin` or apply `@lukurauha/shelf/seed`, or point `collection` at an existing collection such as `posts`:
   - Fields: a required `string` title field (`title` by default) and a `portableText` body field (`content` by default).
   - Supports: `drafts` and `preview` (optionally `revisions` and `seo`).
   - URL pattern: `/read/{slug}` — or `<basePath>/read/{slug}` (for example `/shelf/read/{slug}`) when `basePath` is set, so EmDash's Preview button opens the shelf reader.

## Upgrading from 0.2

Books now live in an EmDash collection instead of plugin storage, and `@lukurauha/shelf/loader` was removed. When upgrading an existing site:

1. Remove `shelfBooks` and `shelfBooksLoader` from `src/live.config.ts`, leaving only `_emdash`.
2. Add the `books` collection in `/_emdash/admin` (as described in step 4 above), or configure `collection` and `fields` to use an existing collection.
3. Re-add any books you want to keep as collection entries; books stored by the previous plugin are not migrated automatically.
4. Review site access: published books are public without signing in. Leave books as drafts or put Cloudflare Access in front of the site if it should stay private.

Ready to deploy? Continue to [Self-hosting](/docs/self-hosting/).
