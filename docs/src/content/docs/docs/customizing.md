---
title: Customizing
description: Integration options, existing EmDash collections, component overrides, and seed configuration for @lukurauha/shelf.
---

Configure `@lukurauha/shelf` in `astro.config.mjs` without forking the package.

## Integration options

| Option            | Default                                                                            | Purpose                                                                                                                                 |
| ----------------- | ---------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `collection`      | `"books"`                                                                          | EmDash collection whose entries appear as books on the shelf                                                                            |
| `fields`          | `{ title: "title", content: "content" }`                                           | Field slugs in `collection` for the title (`string`) and body (`portableText`), plus optional `author` (`string`) and `cover` (`image`) |
| `title`           | `"lukurauha shelf"`                                                                | Site title in browser tabs, footers, and EmDash pages                                                                                   |
| `description`     | Localized default                                                                  | Default `<meta name="description">`                                                                                                     |
| `defaultLocale`   | `"en"`                                                                             | Default UI language (`"en"`, `"ja"`, or `"fr"`) when no language cookie is set                                                          |
| `basePath`        | `"/"`                                                                              | Mount path for shelf routes (for example `"/shelf"`)                                                                                    |
| `components`      | `{}`                                                                               | Astro component overrides for `Header`, `Footer`, `Logo`, and `Head`                                                                    |
| `fonts`           | `true`                                                                             | Register Google Fonts (Literata, Noto Sans JP, Noto Serif JP) via Astro fonts                                                           |
| `cmsPages`        | `true` at `"/"`, else `false`                                                      | Inject EmDash `/[slug]` route                                                                                                           |
| `disable404Route` | `false` at `"/"`, else `true`                                                      | Skip injecting `/404` when `true`                                                                                                       |
| `links`           | `{ about: "/about", privacy: "/privacy" }` when `cmsPages` is `true`, else `false` | Footer and settings links (set either key to `false` to hide)                                                                           |

## Use an existing collection

Point `collection` and `fields` at an existing EmDash collection such as `posts` to read its entries in the shelf reader:

```js title="astro.config.mjs"
lukurauhaShelf({
	basePath: "/shelf",
	collection: "posts",
	fields: {
		title: "title",
		content: "body",
	},
});
```

Set that collection's URL pattern in EmDash to `/read/{slug}` — or `<basePath>/read/{slug}` (for example `/shelf/read/{slug}`) when `basePath` is set — so EmDash's Preview button opens the shelf reader.

## Override components

Pass Astro component paths under `components`. `Header`, `Footer`, and `Logo` replace the built-in components, while `Head` appends tags inside `<head>`. A custom `Header` receives `{ showAddAction?: boolean }`.

```js title="astro.config.mjs"
lukurauhaShelf({
	title: "My Shelf",
	components: {
		Header: "./src/components/MyHeader.astro",
		Footer: "./src/components/MyFooter.astro",
	},
});
```

## Default seed collections and pages

`seed/seed.json` (also exported as `@lukurauha/shelf/seed`) defines the `books` collection (with URL pattern `/read/{slug}`) and the initial `/about` and `/privacy` copy (English, Japanese, and French) under `content.pages`. Edit it before initial setup to change defaults on new deployments, and update the collection's URL pattern to `<basePath>/read/{slug}` when using a custom `basePath`. On a running server, edit collections and **Pages** in `/_emdash/admin` ([Self-hosting](/docs/self-hosting/)).
