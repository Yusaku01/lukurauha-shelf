# @lukurauha/shelf

Astro integration and EmDash native plugin for **lukurauha shelf**. Converts Markdown, plain text, and HTML on the server and stores books per authenticated user in EmDash plugin storage.

Requires Node.js 24+, Astro 7+, EmDash 1.6+, `@astrojs/react` 7+, and React 19+.

## Installation

```sh
pnpm add @lukurauha/shelf
```

Or scaffold a standalone project:

```sh
pnpm create lukurauha-shelf my-shelf
```

## Usage

```js
// astro.config.mjs
import node from "@astrojs/node";
import react from "@astrojs/react";
import lukurauhaShelf, { shelfPlugin } from "@lukurauha/shelf";
import { defineConfig } from "astro/config";
import emdash, { local } from "emdash/astro";
import { sqlite } from "emdash/db";

export default defineConfig({
	output: "server",
	adapter: node({ mode: "standalone" }),
	trailingSlash: "ignore",
	integrations: [
		react(),
		emdash({
			database: sqlite({ url: "file:./data.db" }),
			storage: local({ directory: "./uploads", baseUrl: "/_emdash/api/media/file" }),
			plugins: [shelfPlugin()],
			toolbar: false,
		}),
		lukurauhaShelf(),
	],
});
```

## Documentation

Offline docs ship in `./docs/` (`./docs/README.md`). Online docs and LLM indexes live at https://shelf.lukurauha.me/ (`https://shelf.lukurauha.me/llms.txt`).
