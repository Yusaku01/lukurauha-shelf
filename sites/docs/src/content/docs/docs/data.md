---
title: Data and storage
description: Where books and reading positions live, who can read or edit them, cross-device reading, and limits.
---

Books are stored as entries in an EmDash collection (`books` by default). Reading positions are saved in your browser and, when signed in, on the server under your account. Display settings stay on each device.

## Books and visibility

Each book is an entry in the configured EmDash collection (title, slug, Portable Text body, publication status, author, and timestamps) served at `/read/<slug>/`. Books imported from the shelf receive a short ASCII slug ([Add a book](/docs/#add-a-book)), while books created in the EmDash editor use EmDash's slug rules; any slug can be edited in EmDash.

- **Published books are open to anyone who can reach the server.** Anyone with access to your site can read published books on `/` and `/read/<slug>/` without signing in. lukurauha shelf has no "signed-in only" reading switch.
- **Drafts do not appear on the public shelf.** Direct requests to `/read/<slug>/` return `404` for unpublished entries. Drafts open in the EmDash admin (**Contributor** or higher) or through an EmDash preview URL carrying a signed `_preview` token (`?_preview=...`).
- **Handle preview URLs with care.** Signed-in writers see their own drafts under **Your drafts** on `/`; opening a draft from the shelf requests a preview URL that expires after 1 hour (`Cache-Control: private, no-store`). Anyone who has a valid preview URL can read that draft without signing in until it expires. Drafts are work in progress, not a way to publish privately for specific readers.

EmDash roles apply across the whole site, so a book cannot be kept private to a single user on a shared server (any **Contributor** or higher can read drafts in EmDash):

| Role               | Permissions on the shelf and in EmDash                                                       |
| ------------------ | -------------------------------------------------------------------------------------------- |
| Guest (signed out) | Read published books; reading position stays in this browser                                 |
| Subscriber (`10`)  | Read published books; sync reading position across signed-in devices                         |
| Contributor (`20`) | Add books as drafts, read drafts in EmDash, edit own drafts                                  |
| Author (`30`)      | Contributor permissions, plus edit, publish, and delete own books (not other people's books) |
| Editor (`40`)      | Edit, publish, and delete any book on the site                                               |
| Admin (`50`)       | Editor permissions, plus manage users, collections, and site settings                        |

**Author** accounts cannot publish, edit, or delete other people's books; only **Editor** and **Admin** accounts can act on any book. To create accounts and assign roles, see [Invite people](/docs/self-hosting/#invite-people).

:::caution
To restrict the site (published books included) to specific people, put an access gate such as [Cloudflare Access](/docs/self-hosting/#keep-a-cloudflare-server-private) or reverse-proxy authentication in front of the entire server rather than relying on drafts. The server operator also has direct access to the database. `/settings/` links to `/privacy` (**Data handling**) so the operator can state their policy before inviting others.
:::

## Reading position and cross-device reading

Your browser stores local reading positions in `localStorage` (`lukurauha-progress:<id>`), and `/` shows each book's local progress whenever it is newer than the server record (including when signed out).

When you are signed in with any account (**Subscriber** or higher), the `lukurauha-shelf` EmDash plugin also saves your reading position and last-opened time per book under your account, and `/` shows a **Continue reading** card for your most recent book. Account reading records are kept per user and are not shown to other users.

1. Open your server URL in another browser and go to `/settings/` (or select **Sign in to add books** on an empty shelf).
2. Sign in with the same account.

Your place is saved as you read; when opening a book, the newer of the browser position and account position wins.

## On your device

Browser `localStorage` stores:

- `lukurauha-progress:<id>`: local reading position per book
- `lukurauha:theme`: **Site theme** (**Match device**, **Light**, or **Dark**)
- `lukurauha:reader`: reader display settings (text size, typeface, line spacing, paper)

Site theme and reader display settings stay in this browser and are never sent to the server.

Your browser also stores same-origin cookies for your EmDash sign-in session and display language preference (`lukurauha-locale` for `/` and `emdash-locale` for `/_emdash`, defaulting to English unless changed via `defaultLocale`).

## Publishing, editing, deleting, and signing out

Accounts with publish permission (**Author** for own drafts; **Editor** and **Admin** for any draft) can publish drafts from the reader, **Your drafts** on `/`, or `/_emdash/admin`. Editing, unpublishing, and deleting books happen in EmDash.

| Action                                                                      | Effect                                                                                  |
| --------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| Reader draft bar → **Publish** (drafts)                                     | Publishes the book to `/` and reloads at `/read/<slug>/` without the preview token      |
| **Your drafts** menu (`…`) → **Publish to the shelf**                       | Publishes the draft and reloads the shelf                                               |
| Shelf book menu (`…`) → **Edit in EmDash**, or reader → **Edit**            | Opens `/_emdash/admin/content/<collection>/<id>` to edit, publish, unpublish, or delete |
| `/settings/` → **Manage books in EmDash** (Contributor+) or **Open EmDash** | Opens the collection list or EmDash admin                                               |
| `/settings/` → **Sign out**                                                 | Signs out this browser only; books, account reading records, and local settings stay    |

## Limits

| Limit                               | Value                                           | When exceeded                                                           |
| ----------------------------------- | ----------------------------------------------- | ----------------------------------------------------------------------- |
| Size per imported file or paste     | 900 KB (UTF-8 bytes; `.md` / `.txt` from shelf) | Upload or paste from the shelf UI is rejected                           |
| Books listed on `/`                 | 200 published + 200 own drafts                  | Older entries are omitted from `/` (still open by URL and EmDash admin) |
| Reading progress records per reader | 5,000 books on the server                       | New records are not saved on the server (`localStorage` still saves)    |
