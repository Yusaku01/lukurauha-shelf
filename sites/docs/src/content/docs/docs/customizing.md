---
title: Customizing
description: Integration options, existing EmDash collections, component overrides, and seed configuration for @lukurauha/shelf.
---

Configure `@lukurauha/shelf` in `astro.config.mjs` without forking the package.

## Integration options

| Option            | Default                                                                            | Purpose                                                                                                                                                        |
| ----------------- | ---------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `collection`      | `"books"`                                                                          | EmDash collection whose entries appear as books on the shelf                                                                                                   |
| `fields`          | `{ title: "title", content: "content" }`                                           | Field slugs in `collection` for the title (`string`) and body (`portableText`), plus optional `author` (`string`), `cover` (`image`), and `notes` (`repeater`) |
| `title`           | `"lukurauha shelf"`                                                                | Site title in browser tabs, footers, and EmDash pages                                                                                                          |
| `description`     | Localized default                                                                  | Default `<meta name="description">`                                                                                                                            |
| `defaultLocale`   | `"en"`                                                                             | Default UI language (`"en"`, `"ja"`, or `"fr"`) when no language cookie is set                                                                                 |
| `basePath`        | `"/"`                                                                              | Mount path for shelf routes (for example `"/shelf"`)                                                                                                           |
| `components`      | `{}`                                                                               | Astro component overrides for `Header`, `Footer`, `Logo`, and `Head`                                                                                           |
| `fonts`           | `true`                                                                             | Register Google Fonts (Literata, Noto Sans JP, Noto Serif JP) via Astro fonts                                                                                  |
| `cmsPages`        | `true` at `"/"`, else `false`                                                      | Inject EmDash `/[slug]` route                                                                                                                                  |
| `disable404Route` | `false` at `"/"`, else `true`                                                      | Skip injecting `/404` when `true`                                                                                                                              |
| `links`           | `{ about: "/about", privacy: "/privacy" }` when `cmsPages` is `true`, else `false` | Footer and settings links (set either key to `false` to hide)                                                                                                  |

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

## Term explanations field

Check the `books` collection in EmDash for a field called `notes`. Updating the package alone leaves existing collections unchanged.

If the field is missing, use an account with schema management permissions to add an optional `repeater` field named `notes` and labeled **Term explanations**. Make all three fields within each row required.

| Slug   | Type     | Label       |
| ------ | -------- | ----------- |
| `id`   | `string` | ID          |
| `term` | `string` | Term        |
| `body` | `text`   | Explanation |

For another collection or field name, set `fields.notes` to the field slug. Try the [Markdown example](/docs/#explain-a-term) to check the result.

## Change or hide the shelf heading

With an **Admin** account, open `/_emdash/admin` → **Plugins** → `lukurauha-shelf` → **Settings** (`/_emdash/admin/plugins-manager/lukurauha-shelf/settings`) to change or hide the heading, introduction, and book count above the published books on the shelf home page.

- **Show the shelf heading** (on by default): turn off to hide the heading, book count, and introduction above the published books. The books themselves still appear.
- **Show the book count** (on by default): turn off to hide the number next to the shelf heading and next to **Your drafts**.
- **Shelf heading** (English, 日本語, Français): replaces the built-in heading (`"Shelf"`, `"本棚"`, or `"Étagère"`).
- **Shelf introduction** (English, 日本語, Français): replaces the line shown under the heading to visitors who are not signed in (built-in English: `"Anyone can read these books, one page at a time. No account needed."`).
- **Book count** (English, 日本語, Français): pattern where `{count}` becomes the number next to both the shelf heading and **Your drafts**. There is no singular/plural handling, so the same pattern is used for 1 and for larger counts.

Empty fields keep the built-in text for that language. Each language reads only its own fields and does not fall back to English. EmDash stores these values under the plugin's options (not in a collection) and reads them when the shelf home page renders.

For example, a blog backed by a `posts` collection can set **Shelf heading (English)** to `Blog`, **Shelf introduction (English)** to a short line for readers, and **Book count (English)** to `{count} posts` (and **Book count (日本語)** to `{count}記事` if the site also serves Japanese).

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
