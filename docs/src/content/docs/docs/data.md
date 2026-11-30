---
title: Data and storage
description: What is stored on the server versus this browser, who can read your books, deletion behavior, and limits.
---

Books and reading positions are stored on the server under your account and follow you to any device. Site theme, reader display settings, and language stay on each browser and are not stored in your account.

## Server vs this device

The table below shows where each piece of data lives and whether it appears when you sign in on another device.

| Data                                                                              | Stored on         | Follows your account to other devices |
| --------------------------------------------------------------------------------- | ----------------- | ------------------------------------- |
| Books (text, title, format, size, timestamps)                                     | Server database   | Yes                                   |
| Reading position (newest position wins)                                           | Server database   | Yes                                   |
| Shelf order (most recently opened first)                                          | Server database   | Yes                                   |
| Account email and passkey credentials                                             | Server database   | Yes                                   |
| **Site theme** (**Match device**, **Light**, **Dark**)                            | This browser only | No                                    |
| Reader **Aa** settings (**Text size**, **Typeface**, **Line spacing**, **Paper**) | This browser only | No                                    |
| Display language (`lukurauha-locale`, `emdash-locale` cookies)                    | This browser only | No                                    |
| Sign-in session cookie                                                            | This browser only | No                                    |

On `/settings/`, **Site theme** notes: _"Saved in this browser only, not in your account."_

![Settings page showing server storage summary for your account and browser-only notes for Site theme and Language](../../../assets/screenshots/en/settings-page.png)

## Privacy and who can read your books

Books are stored per signed-in user in EmDash plugin storage (`lukurauha-shelf`), and HTML is sanitized on the server before rendering.

Other users cannot list or read your books, and books never appear in EmDash public pages, search, or media storage. In the EmDash admin, **Plugins → Bookshelf** shows only the signed-in user's own books.

:::caution
The server operator has direct access to the database and **can technically read stored books**. `/settings/` links to `/privacy` (**Data handling**) so the operator can state their policy before inviting others.
:::

## Deleting books and signing out

Deletions cannot be undone. Browser-only settings (site theme, **Aa** display settings, and language) stay in each browser when you delete books or sign out.

| Action                                                                                 | Effect                                                         |
| -------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| Book menu (`…`) → **Delete**                                                           | Permanently deletes that book from the server on every device  |
| Admin **Plugins → Bookshelf** → **Delete**                                             | Permanently deletes that book from the server on every device  |
| `/settings/` → **Sign out**                                                            | Signs out this browser only; books on the server stay          |
| `/settings/` → **Delete books stored on this server** → **Delete all books on server** | Permanently deletes every book in your account from the server |

## Limits

Server storage enforces the following per-book and per-account limits:

| Limit             | Value          | When exceeded                                        |
| ----------------- | -------------- | ---------------------------------------------------- |
| Size per book     | 900 KB (UTF-8) | Upload or paste is rejected                          |
| Books per account | 500 books      | New books are blocked until you delete existing ones |
