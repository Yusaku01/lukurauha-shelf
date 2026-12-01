---
"@lukurauha/shelf": minor
"create-lukurauha-shelf": minor
---

Stores books as entries in an EmDash collection (`books` by default) instead of per-user plugin storage, affecting all existing `@lukurauha/shelf` sites and new projects scaffolded with `create-lukurauha-shelf`.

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
