# @lukurauha/shelf

## 0.4.0

### Minor Changes

- c8a0e3c: Adds direct draft publishing from the reader and the shelf so writers can put a draft on the public shelf without opening EmDash.

  - **Reader top bar:** draft books show a **Publish** button next to **Edit**, and the top bar stays visible until the book is published. Selecting **Publish** publishes the book and reloads at `/read/<slug>/` without the preview token, removing the **Draft** badge.
  - **Shelf menu:** drafts under **Your drafts** on `/` include **Publish to the shelf** above **Edit in EmDash** in the `…` menu, publishing the draft and reloading the shelf.
  - **Roles:** **Author** accounts see the publish actions for their own drafts, and **Editor** and **Admin** accounts see them for any draft. **Contributor** accounts cannot publish and continue to see **Edit** and **Edit in EmDash**.
  - **Draft badge fix:** the reader's **Draft** badge now reflects the entry's published status instead of the `?_preview=` query parameter, so reopening an old preview link for an already-published book no longer labels it as a draft.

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

- 5b77053: Open the "Paste text to read" action in a modal sheet instead of an inline disclosure so the file and paste buttons keep their horizontal layout.
- 5b77053: Center the previous and next page chevrons inside the circular buttons of the sample book using inline SVG icons.

## 0.2.1

### Patch Changes

- 3940dd9: Reduces the layout shift while Noto Sans JP and Noto Serif JP load. Astro generated metric-adjusted fallbacks for these fonts from their Japanese subsets, so Latin text rendered about twice as wide until the web font arrived. While the Japanese web fonts load, Latin text now uses system fallbacks closer to its final width, reducing visible line-wrap changes.

## 0.2.0

### Minor Changes

- f825da4: Remove the `customCss` option. The shelf no longer loads extra stylesheets, and new projects no longer include `src/styles/custom.css`. Passing `customCss` now logs a warning and is ignored; remove it from `lukurauhaShelf()` in `astro.config.mjs`. To change the look, patch the package with `pnpm patch @lukurauha/shelf`.

## 0.1.1

### Patch Changes

- c1e5d31: Fix new projects failing to build with `Could not resolve '../../plugin.js'`. The published package shipped `src/lib/server/library.ts`, which imported the unpublished `src/plugin.ts`; the plugin ID now lives in `src/lib/plugin-id.ts`. The bundled `virtual.d.ts` also stops importing the unpublished `src/options.ts`.
