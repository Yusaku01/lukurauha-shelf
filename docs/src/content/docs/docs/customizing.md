---
title: Customize and integrate
description: Integration options, component overrides, default seed pages, and adding @lukurauha/shelf to an existing Astro + EmDash site.
---

Configure `@lukurauha/shelf` in `astro.config.mjs` without forking the package, or mount it inside an existing Astro + EmDash site.

## Integration options

`lukurauhaShelf()` accepts the following options:

| Option            | Default                                                                            | Purpose                                                                       |
| ----------------- | ---------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `title`           | `"lukurauha shelf"`                                                                | Site title in browser tabs, footers, and EmDash pages                         |
| `description`     | Localized default                                                                  | Default `<meta name="description">`                                           |
| `defaultLocale`   | `"en"`                                                                             | Default UI language (`"en"` or `"ja"`) when no language cookie is set         |
| `basePath`        | `"/"`                                                                              | Mount path for shelf routes (for example `"/shelf"`)                          |
| `components`      | `{}`                                                                               | Astro component overrides for `Header`, `Footer`, `Logo`, and `Head`          |
| `fonts`           | `true`                                                                             | Register Google Fonts (Literata, Noto Sans JP, Noto Serif JP) via Astro fonts |
| `cmsPages`        | `true` at `"/"`, else `false`                                                      | Inject EmDash `/[slug]` route                                                 |
| `disable404Route` | `false` at `"/"`, else `true`                                                      | Skip injecting `/404` when `true`                                             |
| `links`           | `{ about: "/about", privacy: "/privacy" }` when `cmsPages` is `true`, else `false` | Footer and settings links (set either key to `false` to hide)                 |

## Override components

Pass Astro component paths under `components`. A custom `Header` receives `{ showAddAction?: boolean }`.

```js title="astro.config.mjs"
lukurauhaShelf({
	title: "My Shelf",
	components: {
		Header: "./src/components/MyHeader.astro",
		Footer: "./src/components/MyFooter.astro",
	},
});
```

## Default seed pages

Initial `/about` and `/privacy` copy (English and Japanese) comes from `content.pages` in `seed/seed.json`. Edit it before initial setup to change defaults on new deployments; to update a running server, edit **Pages** in `/_emdash/admin` ([Put it online](/docs/self-hosting/#invite-people)).

## Add to an existing Astro + EmDash site

Requires Astro 7+, EmDash 1.6+, `@astrojs/react` 7+, and React 19+.

First, install the package:

```sh
pnpm add @lukurauha/shelf
```

Next, add `shelfPlugin()`, `lukurauhaShelf()`, `output: "server"`, `trailingSlash: "ignore"`, and `i18n` to `astro.config.mjs`. Set `basePath` to mount shelf under a sub-path (for example `"/shelf"`):

```js title="astro.config.mjs" ins={3,9,11-16,22,24-26}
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
	i18n: {
		defaultLocale: "en",
		locales: ["en", "ja"],
		routing: { prefixDefaultLocale: false },
	},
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

Optionally, to query user books via Astro's Live Content Layer, register `shelfBooks` in `src/live.config.ts`:

```ts title="src/live.config.ts"
import { shelfBooksLoader } from "@lukurauha/shelf/loader";
import { defineLiveCollection } from "astro:content";
import { emdashLoader } from "emdash/runtime";

export const collections = {
	_emdash: defineLiveCollection({ loader: emdashLoader() }),
	shelfBooks: defineLiveCollection({ loader: shelfBooksLoader() }),
};
```
