---
title: Getting started
description: Create a lukurauha shelf project, start the dev server, and open your first book.
---

Run lukurauha shelf locally and open your first book.

## Requirements

- Node.js 24 or later
- pnpm

## Create a new project

`create-lukurauha-shelf` scaffolds a standalone Astro + EmDash project configured with SQLite. Pass `--title "My Shelf"` to set a custom site title, or `-y` to accept defaults without prompts.

1. Scaffold the project and enter its directory:

   ```sh
   pnpm create lukurauha-shelf my-shelf
   cd my-shelf
   ```

2. Install dependencies and start the development server:

   ```sh
   pnpm install
   pnpm dev
   ```

3. Open `http://localhost:4321/_emdash/api/setup/dev-bypass?redirect=/`. This creates the dev account, finishes initial setup, signs you in, and redirects to `/`.

Add a `.md`, `.txt`, or `.html` file via **Choose a file to read**, or open **Paste text to read** and select **Read this text**. Page one opens right away; select **Shelf** to return to `/` and confirm your cover appears on the shelf.

## Add to an existing Astro + EmDash site

Requires Astro 7+, EmDash 1.6+, `@astrojs/react` 7+, and React 19+.

1. Install the package:

   ```sh
   pnpm add @lukurauha/shelf
   ```

2. Add `shelfPlugin()` and `lukurauhaShelf()` to `astro.config.mjs`. Set `basePath` when mounting under a sub-path:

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

3. To query user books through Astro's Live Content Layer, register `shelfBooks` in `src/live.config.ts`:

   ```ts title="src/live.config.ts"
   import { shelfBooksLoader } from "@lukurauha/shelf/loader";
   import { defineLiveCollection } from "astro:content";
   import { emdashLoader } from "emdash/runtime";

   export const collections = {
   	_emdash: defineLiveCollection({ loader: emdashLoader() }),
   	shelfBooks: defineLiveCollection({ loader: shelfBooksLoader() }),
   };
   ```

## Common commands

| Command      | Purpose                                               |
| ------------ | ----------------------------------------------------- |
| `pnpm dev`   | Start the Astro development server                    |
| `pnpm build` | Build the production Node.js standalone output        |
| `pnpm start` | Run the built server (`node ./dist/server/entry.mjs`) |
| `pnpm check` | Run Astro type checks                                 |

Continue to [Self-hosting](/docs/self-hosting/) when you are ready to deploy.
