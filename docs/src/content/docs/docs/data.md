---
title: Data and storage
description: Where books and reading positions live, who can read or edit them, cross-device reading, and limits.
---

Books are stored as entries in an EmDash collection (`books` by default). Reading positions are saved in your browser and, when signed in, on the server under your account. Display settings stay on each device.

## Books and visibility

Each book is an entry in the configured EmDash collection (title, Portable Text body, status, author, and timestamps) served at `/read/<slug>/`.

- **Published books are public.** Anyone who can reach your server can read published books on `/` without signing in. lukurauha shelf has no "signed-in only" switch.
- **Drafts stay off the public shelf.** Unpublished entries return `404` at `/read/<slug>/` unless opened through an EmDash preview link (`?_preview=` token). Signed-in writers see their own drafts under **Your drafts** on `/`, where opening a draft requests a preview link from EmDash. Accounts with permission to publish can put a draft on the public shelf with **Publish** in the reader or `…` → **Publish to the shelf** under **Your drafts**.

EmDash roles apply across the whole site, so a book cannot be kept private to a single user on a shared server:

| Role               | Permissions on the shelf and in EmDash                                  |
| ------------------ | ----------------------------------------------------------------------- |
| Guest (signed out) | Read published books; reading position stays in this browser            |
| Subscriber (`10`)  | Read published books; sync reading position across signed-in devices    |
| Contributor (`20`) | Add books as drafts, read drafts, edit own drafts                       |
| Author (`30`)      | Edit and publish own books                                              |
| Editor (`40`)      | Edit and publish any book                                               |
| Admin (`50`)       | Edit and publish any book, manage users, collections, and site settings |

:::caution
To restrict the site to specific people, leave books as drafts or put an access gate such as [Cloudflare Access](/docs/self-hosting/#keep-a-cloudflare-server-private) in front of the entire site. The server operator also has direct access to the database. `/settings/` links to `/privacy` (**Data handling**) so the operator can state their policy before inviting others.
:::

## Reading position and cross-device reading

Guests keep their reading position in browser `localStorage` (`lukurauha-progress:<id>`).

When you are signed in with any account (**Subscriber** or higher), the `lukurauha-shelf` EmDash plugin also saves your reading position and last-opened time per book under your account, and `/` shows a **Continue reading** card for your most recent book.

1. Open your server URL in another browser and go to `/settings/` (or select **Sign in to add books** on an empty shelf).
2. Sign in with the same account.

Your place is saved as you read; when opening a book, the newer of the browser position and account position wins.

## On your device

**Site theme** (**Match device**, **Light**, or **Dark**) and reader display settings (text size, typeface, line spacing, paper) stay in `localStorage` on each browser and are never sent to the server. Reading position is also kept in `localStorage`.

Your browser also keeps same-origin cookies for your sign-in session and language preference (`lukurauha-locale` and `emdash-locale`).

## Publishing, editing, deleting, and signing out

Drafts can be published directly from the reader or **Your drafts** on `/` (**Author** for own drafts; **Editor** and **Admin** for any draft). Editing, unpublishing, and deleting books happen in EmDash. Display settings and language preference stay in each browser.

| Action                                                                      | Effect                                                                               |
| --------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| Reader top bar → **Publish** (drafts)                                       | Publishes the book to `/` and reloads at `/read/<slug>/` without the preview token   |
| **Your drafts** menu (`…`) → **Publish to the shelf**                       | Publishes the draft and reloads the shelf                                            |
| Shelf book menu (`…`) → **Edit in EmDash**, or reader top bar → **Edit**    | Opens `/_emdash/admin/content/<collection>/<id>` to edit, unpublish, or delete       |
| `/settings/` → **Manage books in EmDash** (Contributor+) or **Open EmDash** | Opens the collection list or EmDash admin                                            |
| `/settings/` → **Sign out**                                                 | Signs out this browser only; books, account reading records, and local settings stay |

## Limits

| Limit                               | Value                          | When exceeded                                                    |
| ----------------------------------- | ------------------------------ | ---------------------------------------------------------------- |
| Size per imported file or paste     | 900 KB (UTF-8)                 | Upload or paste from the shelf UI is rejected                    |
| Books listed on `/`                 | 200 published + 200 own drafts | Older entries are omitted from `/` (still open by URL and admin) |
| Reading progress records per reader | 5,000 books                    | New progress records are not saved on the server                 |
