---
title: Data and storage
description: Where books and settings live, who can read them, cross-device reading, deletion, and limits.
---

Books and reading positions are stored on the server under your account. Display settings stay on each device.

## On the server

When you add a book, the server stores its text, title, format, timestamps, and reading position, along with your account email and passkey credentials. HTML is sanitized on the server before rendering.

Books are private to your account. Other users cannot list or read them, and books never appear in EmDash public pages, search, or media storage. In the EmDash admin, **Plugins → Bookshelf** shows only the signed-in user's own books.

:::caution
The server operator has direct access to the database and **can technically read stored books**. `/settings/` links to `/privacy` (**Data handling**) so the operator can state their policy before inviting others.
:::

## On your device

**Site theme** (**Match device**, **Light**, or **Dark**) and reader display settings (text size, typeface, line spacing, paper) stay in your browser on each device and are never sent to the server.

Your browser also keeps same-origin cookies for your sign-in session and language preference.

## Reading across devices

Any account with the `Subscriber` role or higher can open the same shelf on multiple devices:

1. Open your server URL in another browser and select **Sign in to open your shelf**.
2. Sign in with the same account to open your shelf at `/`.

Your place is saved as you read, and the most recent position wins across devices.

## Deleting books and signing out

Deletions cannot be undone. Display settings and language preference stay on each browser.

| Action                                                                                 | Effect                                                         |
| -------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| Book menu (`…`) → **Delete** (or admin **Plugins → Bookshelf** → **Delete**)           | Permanently deletes that book from the server on every device  |
| `/settings/` → **Sign out**                                                            | Signs out this browser only; books on the server stay          |
| `/settings/` → **Delete books stored on this server** → **Delete all books on server** | Permanently deletes every book in your account from the server |

## Limits

| Limit             | Value          | When exceeded                                        |
| ----------------- | -------------- | ---------------------------------------------------- |
| Size per book     | 900 KB (UTF-8) | Upload or paste is rejected                          |
| Books per account | 500 books      | New books are blocked until you delete existing ones |
