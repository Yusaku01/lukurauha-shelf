---
title: Introduction
description: How to use lukurauha shelf and where each guide leads.
---

lukurauha shelf turns long text into a paged book you read on your own server. It ships as an [Astro](https://astro.build/) integration and an [EmDash](https://emdashcms.com/) plugin.

The project is open source (MIT) with no hosted service; you deploy and run it on your own server.

## Reading books

Sign in and drop in a file or paste text. The server converts your text into formatted HTML, stores it under your account, and opens page one immediately.

Add a book in any of these ways:

- Choose a `.md`, `.txt`, or `.html` file from the file picker, or drop it anywhere on the page
- Open the paste section, paste text, and select the submit button
- When your shelf already has at least one book, use the add-book button in the header

Limits are 900 KB per book (UTF-8) and 500 books per user. See [Books and data storage](/docs/data/) for storage details.

In the reader, open **Aa** in the top right to adjust display settings per device. Wide screens show a two-page spread.

- Font size
- Typeface (defaults to sans-serif Gothic; switchable to serif Mincho)
- Line spacing (tight, standard, relaxed)
- Paper tone (white, sepia, night)

Sign in with the same account on another device to access your shelf and resume from your saved reading position. See [Reading across devices](/docs/devices/).

## Guides

- [Run locally](/docs/getting-started/): create a project, start the dev server, and open your first book
- [Self-hosting](/docs/self-hosting/): run on Node.js or Cloudflare Workers
- [Books and data storage](/docs/data/): where books are stored, who can read them, and limits
- [Reading across devices](/docs/devices/): cross-device progress and deletion behavior
- [Inviting people](/docs/operating/): invite family or friends to your server
- [Customizing](/docs/customizing/): override components, set options, and edit the `/about` and `/privacy` pages
