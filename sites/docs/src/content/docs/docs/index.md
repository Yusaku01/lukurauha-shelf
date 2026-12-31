---
title: Introduction
description: How lukurauha shelf works and how to add and read books.
---

lukurauha shelf turns entries from an [EmDash](https://emdashcms.com/) collection into paged books on a self-hosted [Astro](https://astro.build/) + EmDash server. Published books appear on `/` and open at `/read/<slug>/` without signing in. It is open source (MIT) with no hosted service; see [Getting started](/docs/getting-started/) to run your own.

## Add a book

Sign in with a **Contributor** account or higher to add books. You can import text from the shelf or write directly in EmDash:

- **Import from the shelf** (opens straight to page one as a draft): select **Choose a file to read** (`.md` or `.txt`, up to 900 KB UTF-8), or open **Paste text to read**, paste text, and select **Read this text** (or press `Ctrl+Enter` / `⌘+Enter`). Once the shelf has books, select **Add book** in the header (`+` on narrow screens) to reach the same controls. Files and pasted text are converted in the browser, saved as EmDash drafts, and opened straight to page one through a preview link (marked with a **Draft** badge). For plain text, a short single-line opening paragraph (40 characters or fewer, without ending punctuation) followed by more text becomes the book's heading. Imported books get a short ASCII slug for `/read/<slug>/`: Latin-script titles become a lowercase hyphenated slug up to 48 characters (accents removed, for example `/read/the-clock-shop/`), titles with non-Latin characters or fewer than 3 usable characters get a random 7-character id (for example `/read/atr8b48/`), and collisions add a 4-character suffix. You can change any book's slug in EmDash. Your own drafts appear under **Your drafts** on `/`.
- **Write in EmDash**: select **Write in the EmDash editor** (or **Write in the EmDash editor instead** inside the add sheet) to open `/_emdash/admin/content/<collection>/new` and write or publish in the EmDash admin.

To put a draft on the public shelf, select **Publish** in the draft bar at the bottom of the reader, select `…` → **Publish to the shelf** under **Your drafts**, or publish it in `/_emdash/admin` (**Author** accounts can publish their own drafts; **Editor** and **Admin** accounts can publish any draft). **Contributor** accounts cannot publish and can open drafts in EmDash via **Edit** or `…` → **Edit in EmDash**. See [Data and storage](/docs/data/) for roles, visibility, and limits.

## Explain a term

On an existing site, check the [term explanations field](/docs/customizing/#term-explanations-field) before importing a book.

In Markdown, put brackets around the exact words to underline. Import this example as a `.md` file to mark just “filtered sunlight”.

```markdown
# A walk

We walked in [filtered sunlight][^light].

[^light]: Light passing through the leaves of trees.
```

Use explicit brackets for phrases and for languages that omit spaces between words. Open the underlined term in the draft to check the selection and explanation before publishing.

In the EmDash editor, add a row under **Term explanations**. Set **ID** to `light`, **Term** to “filtered sunlight” and **Explanation** to the definition. Link “filtered sunlight” in the body to `#note-light`.

## Read a book

- Select a term with a wavy underline to read its explanation in place. To hide the underlines, turn off **Term explanations** in **Aa**.
- On the last page of a published book with multiple pages, select **Read again** to reset your reading position to page one.

- Open any published book on `/` to start reading without signing in.
- Before any books are added, open the bundled sample of Kenji Miyazawa's _Yukiwatari_ (`雪渡り`) from `/` to read it at `/sample/` using the full reader; reading progress stays in this browser and nothing is added to EmDash.
- Turn pages with the **‹** and **›** buttons on the left and right edges, by clicking or tapping the edges, swiping horizontally, or using the keyboard (`ArrowLeft`, `ArrowRight`, `PageUp`, `PageDown`, `Space`, `Shift+Space`, `j`, `k`, `Home`, `End`).
- Tap the center of the page to show or hide the top bar without shifting the page layout. While reading, the top-bar tools fade automatically while the back link stays faintly visible, the book title stays as a subtle running head from page two onward, and the page number and a short progress line stay visible at the bottom center. Screens 1100 px and wider show a two-page spread.
- Select **Aa** in the top right (opens as a bottom sheet on screens 40rem and narrower) to set **Text size**, **Typeface** (**Sans** or **Serif**), **Line spacing** (**Tight**, **Standard**, **Relaxed**), and **Paper** (**Auto**, **White**, **Warm**, **Night**) for this device. **Auto** follows the site or device theme; **White** stays light even in dark mode. Changing these settings or resizing the screen keeps your current passage on the page.
- On published books, accounts that can edit the book see **Edit** in the top bar. On drafts, **Edit** and (for accounts that can publish) **Publish** appear in a bar at the bottom of the reader beside the note **Readers cannot see this yet.** Publishing from the reader reloads the published page and briefly shows **Published. Readers can now find it on the shelf.**
- The UI defaults to English. Switch between English, Japanese, and French from the header language menu (hidden on screens 40rem and narrower) or from `/settings/`.

Your reading position is saved in this browser automatically and shown on `/` even when signed out. Sign in with the same account on another device to keep reading from the same place and see a **Continue reading** card on `/`. See [Data and storage](/docs/data/).
