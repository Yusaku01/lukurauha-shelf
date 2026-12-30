# create-lukurauha-shelf

## 0.5.0

### Minor Changes

- Add inline term explanations to books. Authors can import annotated Markdown or manage notes in EmDash. Readers can open brief explanations beside the text and toggle the annotations in display settings. ([#97](https://github.com/Yusaku01/lukurauha-shelf/pull/97)) Thanks [@Yusaku01](https://github.com/Yusaku01)!

## 0.4.3

### Patch Changes

- Clarifies Japanese copy across the shelf UI and starter `/about` and `/privacy` pages: writes "1ページ" instead of "一ページ", renames the reader's paper setting label from "紙" to "本の素材", and spells out "lukurauha shelf を使って作ったサイト" instead of vague "このサーバー" references. ([#79](https://github.com/Yusaku01/lukurauha-shelf/pull/79)) Thanks [@Yusaku01](https://github.com/Yusaku01)!

## 0.4.2

### Patch Changes

- Updates the `motion` runtime dependency in `@lukurauha/shelf` to `15.0.2`, and updates the starter template in `create-lukurauha-shelf` to use EmDash `1.7.1`, Astro `7.4.14`, and `@astrojs/node` `11.1.15`. ([#78](https://github.com/Yusaku01/lukurauha-shelf/pull/78)) Thanks [@Yusaku01](https://github.com/Yusaku01)!

## 0.4.1

### Patch Changes

- Fixes the `cd` line in the "Next steps" output so it can be pasted into a shell when the project directory name contains spaces, quotes, or other shell characters. ([#61](https://github.com/Yusaku01/lukurauha-shelf/pull/61)) Thanks [@Yusaku01](https://github.com/Yusaku01)!
- Fixes `--title` values containing `$` sequences such as `$&` or `$'` being mangled in new projects, which could leave `astro.config.mjs` with the wrong title or invalid JavaScript. ([#60](https://github.com/Yusaku01/lukurauha-shelf/pull/60)) Thanks [@Yusaku01](https://github.com/Yusaku01)!

## 0.4.0

### Minor Changes

- Adds French as a UI language. Readers can choose it from the header or `/settings/`, and you can make it the default with `lukurauhaShelf({ defaultLocale: "fr" })`. English stays the default. The header button that switched between English and Japanese is now a menu of the available languages.

  New projects also include French **About** and **Data handling** pages and `"fr"` in their Astro `locales`. On an existing site, add `"fr"` to `i18n.locales` in `astro.config.mjs` before writing French versions of those pages in EmDash; until then, French readers see them in the default language.

  ([#42](https://github.com/Yusaku01/lukurauha-shelf/pull/42)) Thanks [@DavidPivert](https://github.com/DavidPivert)!

## 0.3.1

### Patch Changes

- 035e77c: Preserves custom Shelf dependency paths containing quotation marks when generating a new project.

## 0.3.0

### Minor Changes

- 39507a8: Stores books as entries in an EmDash collection (`books` by default) instead of per-user plugin storage, affecting all existing `@lukurauha/shelf` sites and new projects scaffolded with `create-lukurauha-shelf`.

  Previously, books were stored privately per signed-in user in the `lukurauha-shelf` plugin, rendered from Markdown, plain text, or HTML at `/read/?book=<id>`, listed through `@lukurauha/shelf/loader` (`shelfBooksLoader`), and managed on the EmDash **Plugins → Bookshelf** admin page and in `/settings/`.

  Now:

  - Books are entries in an EmDash collection (`books` by default) and open at `/read/<slug>/`. Published books are public on `/` without signing in; drafts appear under **Your drafts** for the signed-in writer and open only through EmDash preview links (`?_preview=`).
  - Adds `collection` (default `"books"`) and `fields` (`{ title: "title", content: "content" }`) options to `lukurauhaShelf()` so existing collections such as `posts` can be read in the shelf reader.
  - Writers (**Contributor** role or higher) can still drop or paste `.md` and `.txt` files (up to 900 KB) from the shelf UI — converted in the browser and saved as drafts in EmDash — or open **Write in the EmDash editor**. Books you can edit include **Edit in EmDash** on `/` and **Edit** in the reader; `/settings/` links to **Manage books in EmDash** (or **Open EmDash**).
  - `shelfPlugin()` now stores only per-reader reading progress (up to 5,000 records per reader). Guests keep reading progress in `localStorage`; signed-in readers sync with their account, with the newer position winning.
  - Removes plugin book storage, the **Plugins → Bookshelf** admin page, `@lukurauha/shelf/loader` (`shelfBooksLoader`), `MAX_BOOKS_PER_USER`, HTML import, and the storage usage / delete-all section in `/settings/`.

  #### What should I do?
  1. Remove `shelfBooks` and `shelfBooksLoader` from `src/live.config.ts`, leaving only EmDash's `_emdash` live collection:

     ```ts
     import { defineLiveCollection } from "astro:content";
     import { emdashLoader } from "emdash/runtime";

     export const collections = {
     	_emdash: defineLiveCollection({ loader: emdashLoader() }),
     };
     ```

  2. Ensure your configured collection exists in EmDash:
     - For a `books` collection, create it in `/_emdash/admin` (or apply `@lukurauha/shelf/seed`) with a required `string` field `title`, a `portableText` field `content`, `drafts` and `preview` enabled, and URL pattern `/read/{slug}` (or `<basePath>/read/{slug}` when `basePath` is set).
     - Or point `lukurauhaShelf({ collection, fields })` in `astro.config.mjs` at an existing collection and update its URL pattern to `<basePath>/read/{slug}` so EmDash's Preview button opens the reader.
  3. Re-add any books you want to keep as EmDash collection entries. Books stored by the previous plugin are not migrated automatically.
  4. Review site visibility: published books are public without signing in, and EmDash roles apply across the site. Keep books as drafts or put an access gate such as Cloudflare Access in front of your site if it should remain private.

### Patch Changes

- 0e26e6a: Points coding agents in new projects to the Cloudflare deployment steps, including the Worker entry point and Wrangler configuration that switching adapters also requires.

## 0.2.1

### Patch Changes

- 4be20c1: Updates the README and agent guide in scaffolded projects with the direct dev sign-in URL, available commands, and integration options such as `defaultLocale`.

## 0.2.0

### Minor Changes

- f825da4: Remove the `customCss` option. The shelf no longer loads extra stylesheets, and new projects no longer include `src/styles/custom.css`. Passing `customCss` now logs a warning and is ignored; remove it from `lukurauhaShelf()` in `astro.config.mjs`. To change the look, patch the package with `pnpm patch @lukurauha/shelf`.

## 0.1.1

### Patch Changes

- ecb47a7: New projects now depend on `@lukurauha/shelf@^0.1.1`, which fixes the dev server and build failing with `Could not import '../../plugin.js'`.
