# @lukurauha/shelf

Astro integration and EmDash plugin for **lukurauha shelf** — turn Markdown, plain text, or HTML into a quiet, paged book stored privately on your own EmDash server and rendered via Astro SSR.

## Installation

```sh
pnpm add @lukurauha/shelf
```

Or scaffold a complete project:

```sh
pnpm create lukurauha-shelf my-shelf
```

## Usage

```js
// astro.config.mjs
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

Docs for users and AI agents are bundled inside `./docs/` and published at https://shelf.lukurauha.me/.
