---
title: Introduction
description: How lukurauha shelf works and how to add and read books.
---

lukurauha shelf turns entries from an [EmDash](https://emdashcms.com/) collection into paged books on a self-hosted [Astro](https://astro.build/) + EmDash server. Published books appear on `/` and open at `/read/<slug>/` without signing in. It is open source (MIT) with no hosted service; see [Getting started](/docs/getting-started/) to run your own.

## Add a book

Sign in with a **Contributor** account or higher to add books. You can import text from the shelf or write directly in EmDash:

- **Import from the shelf** (opens straight to page one as a draft): select **Choose a file to read** (`.md` or `.txt`, up to 900 KB UTF-8), drop a file anywhere on the page, or open **Paste text to read**, paste text, and select **Read this text**. Once the shelf has books, select **Add book** in the header (`+` on narrow screens) to reach the same controls. Files and pasted text are converted in the browser, saved as EmDash drafts, and opened straight to page one through a preview link (marked with a **Draft** badge). Your own drafts appear under **Your drafts** on `/`.
- **Write in EmDash**: select **Write in the EmDash editor** (or **Write in the EmDash editor instead** inside the add sheet) to open `/_emdash/admin/content/<collection>/new` and write or publish in the EmDash admin.

To put a draft on the public shelf, select **Publish** in the reader's top bar or `…` → **Publish to the shelf** under **Your drafts** (**Author** accounts can publish their own drafts; **Editor** and **Admin** accounts can publish any draft). **Contributor** accounts cannot publish and can open drafts in EmDash via **Edit** or `…` → **Edit in EmDash**. See [Data and storage](/docs/data/) for roles, visibility, and limits.

## Read a book

- Open any published book on `/` to start reading without signing in.
- Turn pages by clicking or tapping the left and right edges, swiping horizontally, or using the keyboard (`ArrowLeft`, `ArrowRight`, `PageUp`, `PageDown`, `Space`, `Shift+Space`, `j`, `k`, `Home`, `End`).
- Tap the center of the page to toggle the top and bottom bars. Screens 1100 px and wider show a two-page spread.
- Select **Aa** in the top right to set **Text size**, **Typeface** (**Sans** or **Serif**), **Line spacing** (**Tight**, **Standard**, **Relaxed**), and **Paper** (**White**, **Warm**, **Night**) for this device.
- Accounts that can edit the current book also see **Edit** in the top bar. On a draft, accounts that can publish it also see **Publish**, and the top bar stays visible until the book is published.
- The UI defaults to English. Switch between English and Japanese from the header button (hidden on screens 40rem and narrower) or from `/settings/`.

Your reading position is saved in this browser automatically. Sign in with the same account on another device to keep reading from the same place and see a **Continue reading** card on `/`. See [Data and storage](/docs/data/).
