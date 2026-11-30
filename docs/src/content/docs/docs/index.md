---
title: Overview
description: What lukurauha shelf is, how it works from setup to daily reading, and where to start.
---

lukurauha shelf turns Markdown (`.md`, `.markdown`), plain text (`.txt`), and HTML (`.html`, `.htm`) into a paged book on your own [Astro](https://astro.build/) + [EmDash](https://emdashcms.com/) server. It is open source (MIT) with no hosted service: you either run your own server or sign in to a server someone invited you to.

Books and reading positions are stored on the server under your account, so you can open the same shelf and pick up where you left off on another device. Display settings stay on each browser.

![Signed-out lukurauha shelf home page showing the sample book and the Sign in to open your shelf button](../../../assets/screenshots/en/signed-out-home.png)

## How a shelf is built and used

Building and using a shelf follows three stages:

1. **Run locally** — Scaffold a project on your computer, sign in with the development bypass URL, add your first book, and check the EmDash admin **Bookshelf** view ([Run locally](/docs/getting-started/)).
2. **Put it online** — Decide your public HTTPS URL, deploy privately on Cloudflare Workers or Node.js, create the first admin account with a passkey, and optionally invite others ([Put it online](/docs/self-hosting/)).
3. **Add and read on any device** — Drop files or paste text to open page one right away, adjust **Aa** display settings per device, and sign in on another device to continue reading ([Add and read books](/docs/reading/)).

## Where to start

- **Building your own shelf**: Start with [Run locally](/docs/getting-started/), then follow [Put it online](/docs/self-hosting/). If you already run an Astro + EmDash site, go to [Add to an existing Astro + EmDash site](/docs/customizing/#add-to-an-existing-astro--emdash-site).
- **Invited to someone else's shelf**: You do not need to set up a server. Open the invite link you received to register a passkey, then read [Add and read books](/docs/reading/) and [Data and storage](/docs/data/).
