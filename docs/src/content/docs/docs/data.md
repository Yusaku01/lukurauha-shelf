---
title: Books and data storage
description: Where books and display preferences live, who can access them, and size/count limits.
---

lukurauha shelf stores added books on your signed-in server, while the browser stores only device-local display settings and the EmDash sign-in session cookie.

## Stored on the server

When you add a book, its source text, title, format (`markdown`, `text`, or `html`), byte size, timestamps, and reading position are stored in your server's database under EmDash plugin storage (`lukurauha-shelf`).

Books are keyed per authenticated user (`${userId}:${bookId}`). Other users cannot list or open your books, and books are never added to EmDash public collections, site search, or public media storage (`uploads/` or R2).

In the EmDash admin, **Plugins → Bookshelf** (`/_emdash/admin/plugins/lukurauha-shelf/books`) lists, adds, and deletes the signed-in user's own books. It shows no other user's books, administrators included.

When you open `/read/`, the server converts the stored text to HTML and sanitizes it with `marked` and `sanitize-html` before rendering the page.

:::caution
Because the server operator has direct access to the server database, **the operator can technically read stored books**. `/settings/` links to `/privacy` so you can document your server's policy clearly before inviting family or friends.
:::

## Stored on the device

Display preferences stay in browser `localStorage` and are never sent to the server:

- Color scheme (`lukurauha:theme`: light or dark; removed when set to auto)
- Reader typography (`lukurauha:reader`: font size, typeface, line spacing, paper tone)

EmDash also stores a sign-in session cookie in the browser for same-origin requests.

## Limits

| Limit                  | Value                      | Behavior when exceeded                                |
| ---------------------- | -------------------------- | ----------------------------------------------------- |
| Maximum size per book  | 900 KB (UTF-8 byte length) | Upload or paste is rejected with an error             |
| Maximum books per user | 500 books                  | New books are blocked until existing ones are deleted |

See [Reading across devices](/docs/devices/) for multi-device behavior and deletion.
