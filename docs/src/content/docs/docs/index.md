---
title: Introduction
description: How lukurauha shelf works and where each guide leads.
---

lukurauha shelf turns long text into a paged book on your own server. It ships as an [Astro](https://astro.build/) integration and an [EmDash](https://emdashcms.com/) native plugin.

The project is open source (MIT) with no hosted service; you deploy and run it yourself.

## Reading books

Sign in, then add a book:

- Select **Choose a file to read** for a `.md`, `.txt`, or `.html` file, or drop a file anywhere on the page
- Open **Paste text to read**, paste text, and select **Read this text**
- Once your shelf has at least one book, select **Add book** in the header (`+` on narrow screens)

The server converts and sanitizes the text, stores it under your account, and opens page one immediately. Limits are 900 KB per book (UTF-8) and 500 books per user; see [Data and storage](/docs/data/).

Turn pages by clicking or tapping the left and right edges, swiping horizontally, or using the keyboard (`ArrowLeft`, `ArrowRight`, `PageUp`, `PageDown`, `Space`, `Shift+Space`, `j`, `k`, `Home`, `End`). Tap the center to show or hide the top and bottom bars. Screens 1100 px and wider show a two-page spread.

Select **Aa** in the top right of the reader to adjust display settings per device:

- **Text size**
- **Typeface** (**Sans** by default, or **Serif**)
- **Line spacing** (**Tight**, **Standard**, **Relaxed**)
- **Paper** (**White**, **Warm**, **Night**)

The interface defaults to English and can be switched to Japanese from the header or `/settings/` (on narrow screens, from `/settings/`).

Sign in with the same account on another device to open your shelf and continue from your saved reading position. See [Reading across devices](/docs/devices/).

## Guides

- [Getting started](/docs/getting-started/): create a project, start the dev server, and open your first book
- [Self-hosting](/docs/self-hosting/): deploy on Node.js or Cloudflare Workers
- [Data and storage](/docs/data/): where books and settings live, who can read them, and limits
- [Reading across devices](/docs/devices/): cross-device reading position and deletion behavior
- [Inviting people](/docs/operating/): invite family or friends to your server
- [Customizing](/docs/customizing/): configure integration options, override components, and edit `/about` and `/privacy`
