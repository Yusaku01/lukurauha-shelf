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

2. Open `http://localhost:4321/_emdash/api/setup/dev-bypass?redirect=/`. This creates the dev account, finishes setup, signs you in, and opens `/`.
3. Add a `.md`, `.txt`, or `.html` file or paste text. Page one opens right away; select **Shelf** to confirm the cover appears on `/`.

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

2. Add `shelfPlugin()` and `lukurauhaShelf()` to `astro.config.mjs` (set `basePath` to mount under a sub-path):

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

3. Optional: to query user books via Astro's Live Content Layer, register `shelfBooks` in `src/live.config.ts`:

   ```ts title="src/live.config.ts"
   import { shelfBooksLoader } from "@lukurauha/shelf/loader";
   import { defineLiveCollection } from "astro:content";
   import { emdashLoader } from "emdash/runtime";

   export const collections = {
   	_emdash: defineLiveCollection({ loader: emdashLoader() }),
   	shelfBooks: defineLiveCollection({ loader: shelfBooksLoader() }),
   };
   ```

Ready to deploy? Continue to [Self-hosting](/docs/self-hosting/).
