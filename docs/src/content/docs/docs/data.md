---
title: Data and storage
description: Where books and display settings live, who can access them, and size and count limits.
---

lukurauha shelf stores added books on the server you are signed in to. The browser stores only device-local display settings and cookies for sign-in and language preference.

## Stored on the server

When you add a book, the server stores its source text, title, format (`markdown`, `text`, or `html`), byte size, created/updated/last-opened timestamps, and reading position in EmDash plugin storage (`lukurauha-shelf`). Your sign-in email address and passkey credentials also live in the server database.

Books are keyed per authenticated user (`${userId}:${bookId}`). Other users cannot list or read your books, and books never enter EmDash public collections, site search, or public media storage (`uploads/` or R2).

In the EmDash admin, **Plugins → Bookshelf** (`/_emdash/admin/plugins/lukurauha-shelf/books`) lists, adds, and deletes only the signed-in user's own books. Administrators cannot view other users' books there.

When you open `/read/`, the server converts the stored text to HTML and sanitizes it with `marked` and `sanitize-html` before rendering.

:::caution
Because the server operator has direct access to the server database, **the operator can technically read stored books**. `/settings/` links to `/privacy` (**Data handling**) so you can state your server's policy before inviting others.
:::

## Stored on the device

Display settings stay in browser `localStorage` and are never sent to the server:

- **Site theme** (`lukurauha:theme`: `light` or `dark`; removed when set to **Match device**)
- Reader display settings (`lukurauha:reader`: text size, typeface, line spacing, paper)

The browser also stores same-origin cookies sent with requests to the site:

- EmDash sign-in session cookie
- Language preference cookies (`lukurauha-locale` for `/` and `emdash-locale` for `/_emdash`)

## Limits

| Limit                  | Value                      | Behavior when exceeded                                |
| ---------------------- | -------------------------- | ----------------------------------------------------- |
| Maximum size per book  | 900 KB (UTF-8 byte length) | Upload or paste is rejected with an error             |
| Maximum books per user | 500 books                  | New books are blocked until existing ones are deleted |

See [Reading across devices](/docs/devices/) for cross-device reading position and deletion behavior.
