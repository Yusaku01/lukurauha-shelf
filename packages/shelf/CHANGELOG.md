# @lukurauha/shelf

## 0.8.1

### Patch Changes

- Narrows the underline for Japanese Markdown footnotes when a particle separates the term from the preceding text. Authors can still use `[木漏れ日][^light]` to specify the exact range. ([#110](https://github.com/Yusaku01/lukurauha-shelf/pull/110)) Thanks [@Yusaku01](https://github.com/Yusaku01)!
- Keeps a term explanation open when fonts finish loading on the same page without changing the page count. ([#109](https://github.com/Yusaku01/lukurauha-shelf/pull/109)) Thanks [@Yusaku01](https://github.com/Yusaku01)!

## 0.8.0

### Minor Changes

- Add inline term explanations to books. Authors can import annotated Markdown or manage notes in EmDash. Readers can open brief explanations beside the text and toggle the annotations in display settings. ([#97](https://github.com/Yusaku01/lukurauha-shelf/pull/97)) Thanks [@Yusaku01](https://github.com/Yusaku01)!

### Patch Changes

- Updates Motion to 15.0.3 for the animation readers see when opening a book. ([#101](https://github.com/Yusaku01/lukurauha-shelf/pull/101)) Thanks [@dependabot](https://github.com/apps/dependabot)!
- Adds a “Read again” button on the last page of multi-page published books so touch readers can return directly to page one. ([#94](https://github.com/Yusaku01/lukurauha-shelf/pull/94)) Thanks [@Yusaku01](https://github.com/Yusaku01)!

## 0.7.3

### Patch Changes

- Fixes **Continue reading** and cross-device reading positions occasionally skipping unread lines when reopening a book in a different screen size or two-page spread layout. ([#93](https://github.com/Yusaku01/lukurauha-shelf/pull/93)) Thanks [@Yusaku01](https://github.com/Yusaku01)!
- Fixes tapping or clicking outside the reader's **Aa** display settings turning the page and saving the wrong reading position. ([#92](https://github.com/Yusaku01/lukurauha-shelf/pull/92)) Thanks [@Yusaku01](https://github.com/Yusaku01)!
- Aligns the reader’s back link and display settings with the edges of the text on single pages and two-page spreads. ([#85](https://github.com/Yusaku01/lukurauha-shelf/pull/85)) Thanks [@Yusaku01](https://github.com/Yusaku01)!
- Fixes horizontal touch swipes in the reader being cancelled before turning the page in Chromium browsers. ([#91](https://github.com/Yusaku01/lukurauha-shelf/pull/91)) Thanks [@Yusaku01](https://github.com/Yusaku01)!

## 0.7.2

### Patch Changes

- Clarifies Japanese copy across the shelf UI and starter `/about` and `/privacy` pages: writes "1ページ" instead of "一ページ", renames the reader's paper setting label from "紙" to "本の素材", and spells out "lukurauha shelf を使って作ったサイト" instead of vague "このサーバー" references. ([#79](https://github.com/Yusaku01/lukurauha-shelf/pull/79)) Thanks [@Yusaku01](https://github.com/Yusaku01)!

## 0.7.1

### Patch Changes

- Updates the `motion` runtime dependency in `@lukurauha/shelf` to `15.0.2`, and updates the starter template in `create-lukurauha-shelf` to use EmDash `1.7.1`, Astro `7.4.14`, and `@astrojs/node` `11.1.15`. ([#78](https://github.com/Yusaku01/lukurauha-shelf/pull/78)) Thanks [@Yusaku01](https://github.com/Yusaku01)!

## 0.7.0

### Minor Changes

- Adds plugin settings in the EmDash admin (**Plugins → lukurauha-shelf → Settings**) so **Admin** accounts can customize or hide the heading, introduction, and book count on the shelf home page.

  - **Show the shelf heading** and **Show the book count** are on by default. Turning off **Show the shelf heading** hides the heading, book count, and introduction above the published books while keeping the books themselves; turning off **Show the book count** hides the count next to both the shelf heading and **Your drafts**.
  - **Shelf heading**, **Shelf introduction**, and **Book count** can be set per language (English, 日本語, and Français). **Book count** replaces `{count}` with the number (for example `{count} posts`) for both the shelf and **Your drafts**, using the same pattern for singular and plural counts.
  - Empty fields keep the built-in wording for that language with no fallback from English, so existing sites keep their current appearance until an admin edits the settings.

  ([#57](https://github.com/Yusaku01/lukurauha-shelf/pull/57)) Thanks [@Yusaku01](https://github.com/Yusaku01)!

### Patch Changes

- The **Continue** card on the shelf home page no longer offers a book you have already finished. When nothing is in progress, it shows the most recently opened book you haven't started, or no card at all. ([#63](https://github.com/Yusaku01/lukurauha-shelf/pull/63)) Thanks [@Yusaku01](https://github.com/Yusaku01)!
- Fixes **Choose a file to read** so you can choose the same file again after an import fails, and so the button stays busy while a file is opening. Choosing another file during that time no longer creates a second draft. ([#68](https://github.com/Yusaku01/lukurauha-shelf/pull/68)) Thanks [@Yusaku01](https://github.com/Yusaku01)!
- Keeps pasted book text in the browser tab when a writer's session expires during import, reopening the paste dialog with the text intact after signing back in instead of discarding it. ([#71](https://github.com/Yusaku01/lukurauha-shelf/pull/71)) Thanks [@Yusaku01](https://github.com/Yusaku01)!
- Fixes books without a title always showing the English "Untitled" on the shelf, covers, and reader; they now show "無題" in Japanese and "Sans titre" in French. ([#72](https://github.com/Yusaku01/lukurauha-shelf/pull/72)) Thanks [@Yusaku01](https://github.com/Yusaku01)!
- Fixes a book that fits on a single page staying "Unread" after you read it. Opening such a book now records it as finished, so the shelf shows "Finished" and the Continue card no longer offers "Start reading" for it. ([#66](https://github.com/Yusaku01/lukurauha-shelf/pull/66)) Thanks [@Yusaku01](https://github.com/Yusaku01)!
- Keeps a signed-in reader's saved position when they leave a book right after opening it for the first time. Previously, if the "opened" and "progress" saves for a book with no reading history arrived at the same moment, the position could be lost and the book would start again from page one. ([#64](https://github.com/Yusaku01/lukurauha-shelf/pull/64)) Thanks [@Yusaku01](https://github.com/Yusaku01)!
- Fixes the shelf and sample book showing "Unread" after turning past the first page, or "Finished" on the second-to-last page, of a long book. Progress now shows 1–99% until the last page is reached. ([#62](https://github.com/Yusaku01/lukurauha-shelf/pull/62)) Thanks [@Yusaku01](https://github.com/Yusaku01)!
- Fixes keyboard focus moving out of sync with the visible page in the reader when tabbing forward or backward to a link on another page; the reader now turns to that link's page and keeps the page count aligned. ([#76](https://github.com/Yusaku01/lukurauha-shelf/pull/76)) Thanks [@Yusaku01](https://github.com/Yusaku01)!
- Pressing Space on a focused button or link in the reader, such as **Aa** or the text-size buttons, now activates that control instead of turning the page. Keys pressed inside the display settings panel no longer turn pages either. Arrow keys, Space, and the other page-turning keys still work while you read. ([#65](https://github.com/Yusaku01/lukurauha-shelf/pull/65)) Thanks [@Yusaku01](https://github.com/Yusaku01)!
- Fixes books with slow-loading images cutting off later pages in the reader. The reader now recounts pages after images finish loading or fail to load so the **Next** control stays enabled through the end of the book. ([#77](https://github.com/Yusaku01/lukurauha-shelf/pull/77)) Thanks [@Yusaku01](https://github.com/Yusaku01)!
- Sends a signed-in reader's saved page to the server when they reopen a book, so a page turned while offline or during a failed save now reaches their other devices without turning another page. ([#75](https://github.com/Yusaku01/lukurauha-shelf/pull/75)) Thanks [@Yusaku01](https://github.com/Yusaku01)!
- Stops the cross-page fade and cover morph when a reader has asked their system to reduce motion, so opening a book or moving between pages switches instantly. Readers without that setting see the same transitions as before. ([#67](https://github.com/Yusaku01/lukurauha-shelf/pull/67)) Thanks [@Yusaku01](https://github.com/Yusaku01)!
- **Read sample again** on the empty shelf now opens the sample on page one instead of its last page. An unfinished sample still resumes where you left off. ([#69](https://github.com/Yusaku01/lukurauha-shelf/pull/69)) Thanks [@Yusaku01](https://github.com/Yusaku01)!
- Fixes signing out from Settings silently reloading when the request fails. **Sign out** now waits for EmDash to confirm before reloading, and stays on Settings with a retry message if logout fails. ([#73](https://github.com/Yusaku01/lukurauha-shelf/pull/73)) Thanks [@Yusaku01](https://github.com/Yusaku01)!
- Shows "could not open the draft" and "could not publish" errors on the home shelf as an inline message under **Your drafts** instead of a blocking browser alert, matching how the reader and import report errors. ([#70](https://github.com/Yusaku01/lukurauha-shelf/pull/70)) Thanks [@Yusaku01](https://github.com/Yusaku01)!
- Shows a short message with a reload link on the shelf when books cannot be loaded, instead of telling readers the shelf is empty or showing writers the first-book introduction. A failure to load **Your drafts** shows the same message, and the page responds with `503` so caches and crawlers do not keep the broken view. ([#74](https://github.com/Yusaku01/lukurauha-shelf/pull/74)) Thanks [@Yusaku01](https://github.com/Yusaku01)!

## 0.6.0

### Minor Changes

- Adds optional authors and images on covers. Set `fields.author` to a `string` field or `fields.cover` to an `image` field of your books collection to show them; covers stay as they are otherwise. ([#43](https://github.com/Yusaku01/lukurauha-shelf/pull/43)) Thanks [@DavidPivert](https://github.com/DavidPivert)!
- Adds French as a UI language. Readers can choose it from the header or `/settings/`, and you can make it the default with `lukurauhaShelf({ defaultLocale: "fr" })`. English stays the default. The header button that switched between English and Japanese is now a menu of the available languages.

  New projects also include French **About** and **Data handling** pages and `"fr"` in their Astro `locales`. On an existing site, add `"fr"` to `i18n.locales` in `astro.config.mjs` before writing French versions of those pages in EmDash; until then, French readers see them in the default language.

  ([#42](https://github.com/Yusaku01/lukurauha-shelf/pull/42)) Thanks [@DavidPivert](https://github.com/DavidPivert)!

### Patch Changes

- Announces the author shown on a cloth cover as the book link's description for screen reader users, on the shelf, under **Continue reading**, and under **Your drafts**. ([#50](https://github.com/Yusaku01/lukurauha-shelf/pull/50)) Thanks [@Yusaku01](https://github.com/Yusaku01)!
- Fixes long words in cover titles being split across two lines (for example "Metamorphosi" / "s"). The title now shrinks so the word stays whole. ([#42](https://github.com/Yusaku01/lukurauha-shelf/pull/42)) Thanks [@DavidPivert](https://github.com/DavidPivert)!
- Fixes the empty shelf's heading and introduction being cut off on narrow phone screens. A heading line that is too wide for the screen now wraps instead of running off the edge. ([#44](https://github.com/Yusaku01/lukurauha-shelf/pull/44)) Thanks [@Yusaku01](https://github.com/Yusaku01)!
- Fixes books written in English, French, and other languages that separate words with spaces being justified by stretching the gaps between letters. Lines are now justified between words, and aligned to the start on narrow screens. Japanese books keep their spacing. ([#42](https://github.com/Yusaku01/lukurauha-shelf/pull/42)) Thanks [@DavidPivert](https://github.com/DavidPivert)!
- Fixes volumes of the same work looking alike on small screens: the shelf now shows up to four lines of a book title. ([#43](https://github.com/Yusaku01/lukurauha-shelf/pull/43)) Thanks [@DavidPivert](https://github.com/DavidPivert)!
- Removes the trailing Japanese period from the home page headline in the Japanese UI. ([#46](https://github.com/Yusaku01/lukurauha-shelf/pull/46)) Thanks [@Yusaku01](https://github.com/Yusaku01)!

## 0.5.0

### Minor Changes

- 72d6244: Updates the reader (`/read/<slug>/` and `/sample/`), shelf (`/`), import flow, and settings (`/settings/`) with calmer chrome, titled shelf covers, local progress on the shelf, a full-reader sample book on empty shelves, short ASCII slugs for shelf imports, and removes drag-and-drop file import for all readers and signed-in writers.

  - **Reader:** after about 2 seconds, the top-bar tools fade on every book (including drafts) while the **‹ Shelf** back link stays faintly visible. From page two onward, the book title remains as a faint running head in the top margin (hidden on page one while the bar is hidden), and tapping the center of the page toggles the top bar without shifting the page layout. Quiet previous and next buttons (`‹` / `›`, labeled **Previous page** and **Next page**) sit on the left and right edges alongside edge taps, swipes, and keyboard shortcuts: on page one the next button stays visible until you turn a page, afterward both stay faintly visible while the bar is hidden and become fully visible when it is shown, with previous hidden on the first page and next on the last. The page number and a short progress line sit together at the bottom center, and on wide screens the top bar and bottom draft band stay within a centered 48rem column. Page one now appears immediately while the reader loads, hiding text during load only when restoring a saved position or saved display settings. While restoring them, or if a book is slow to arrive after the shelf's opening animation, a softly pulsing skeleton of title and paragraph bars (two columns on wide screens) appears instead of a blank page. The first heading uses the serif book typeface with title-page spacing, headings use a lighter weight, code blocks match the active paper tone instead of a dark block, blockquotes use a neutral rule, and the amber accent is reserved for the reading progress line and focus rings.
  - **Shelf:** every cover now shows its book title beneath it (up to two lines), covers align at the top with a soft shadow instead of a ledge strip, sections are separated by a hairline, and the header **Add book** button is pill-shaped (round `+` on narrow screens). Signed-out visitors on a populated shelf see a note under the **Shelf** heading explaining that anyone can read without an account. The shelf now shows reading progress saved in this browser (percentage label and cover spine line) whenever it is newer than the server record, so signed-out readers see their progress instead of **Unread**. Opening a book from the shelf tips back without bouncing and opens the cover as one rigid board followed by a page leaf instead of folding.
  - **Sample book:** when a shelf has no books yet, the hero sample card previews Kenji Miyazawa's _Yukiwatari_ (`雪渡り`, from Aozora Bunko) and opens the full reader at `/sample/` (with page turning, **Aa** display settings, and browser-saved progress) without adding an entry to EmDash.
  - **Import:** removes drag-and-drop ("drop a file anywhere on the page") import. Writers now import `.md` and `.txt` files (up to 900 KB) by choosing a file or pasting text, with the format note above the buttons and right-aligned actions in the **Add book** sheet. The **Paste text to read** dialog has a restyled text area, places the draft note and **Read this text** button on one row (full-width button above the note on narrow screens), prevents double submission while creating a draft, and submits with `Ctrl+Enter` or `⌘+Enter`. In plain-text import, a short single-line opening paragraph (40 characters or fewer, not ending in sentence punctuation) followed by more text becomes the book's heading (`h1`). Books imported from the shelf now receive a short ASCII slug instead of EmDash's title-based slug: Latin-script titles become a lowercase hyphenated slug cut at a word boundary up to 48 characters with accents removed (for example `/read/the-clock-shop/`), titles containing non-Latin characters (such as Japanese) or fewer than 3 usable characters get a random 7-character id (for example `/read/atr8b48/`), and collisions append a 4-character suffix (such as `the-clock-shop-k3m9`). Existing books keep their slugs, books created in the EmDash editor still use EmDash's slug rules, and any slug can still be edited in EmDash.
  - **Drafts and publishing:** on drafts, **Edit** and (for **Author** accounts on their own drafts, and **Editor**/**Admin** accounts on any draft) **Publish** sit in a band at the bottom of the reader beside the note **Readers cannot see this yet.** Failed publish attempts display their error message in that band instead of a browser alert, and publishing from the reader briefly shows **Published. Readers can now find it on the shelf.** On published books, **Edit** remains in the top bar for accounts that can edit. On the shelf, the **Paste text to read** sheet notes **Opens as a draft. Readers cannot see it until you publish.**, and the **Add book** sheet note states that readers cannot see drafts until they are published.
  - **Display settings and `/settings/`:** the **Aa** menu opens as a bottom sheet on narrow screens (40rem and under) and remains a popover on wider screens. **Paper** offers four preview swatches — **Auto** (default), **White**, **Warm**, and **Night** — where **Auto** follows the site or device theme and **White** stays light even in dark mode. Readers who previously had **White** selected keep the same appearance with their existing saved preferences. On `/settings/`, **Site theme** and **Language** use segmented buttons, sections are flat and separated by hairlines, info links render as rows with arrows, and the **Language** note clarifies that the choice is saved in this browser only, not in your account.
  - **Fixes:** keeps the passage you are reading on the current page when changing text size, typeface, line spacing, or paper, or when rotating or resizing the screen, instead of drifting a few lines; keeps the top bar visible while the **Aa** panel is open; shows a full focus ring on the text-size buttons; and keeps book text at `/read/<slug>/` read-only even when EmDash edit mode is turned on in the browser for an **Author** or higher account (edit books in EmDash via **Edit**).

  #### What should I do?
  - **File import:** dropping a file anywhere on the shelf page no longer imports it. Signed-in writers should use **Choose a file to read** or **Paste text to read** (or **Add book** in the header when the shelf already has books) instead.
  - **Imported book URLs:** existing books keep their current slugs, so no migration is required. New books imported from the shelf get short ASCII slugs (or a random 7-character id for non-Latin or very short titles). To set a custom URL for a book, open it via **Edit** (or `…` → **Edit in EmDash** on `/`) and edit its slug in the EmDash admin.

### Patch Changes

- 72d6244: Fixes horizontal overflow on narrow screens on `/` that pushed the **Paste text to read** sheet off screen and prevented tapping **Read this text**, and fixes keyboard focus rings on shelf book covers being clipped on the left.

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
