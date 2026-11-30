---
title: Reading across devices
description: Open your shelf from another device, pick up where you left off, and remove books.
---

Because all books live on your server, signing in with the same account on another device shares your entire shelf and reading progress. Any EmDash account with Subscriber (`閲覧者`) role or higher can use the shelf.

## Open your shelf on another device

1. Open your server URL in another browser and follow the sign-in link to `/_emdash/admin/login`.
2. Sign in with the same account; you are redirected back to `/`.

Your covers, reading positions, and currently active book appear automatically.

## When progress saves

In `/read/`, changing pages queues a progress update (`progress`) sent to the server roughly 1.2 seconds after you stop turning pages. Any pending progress is also flushed on `pagehide` when closing or navigating away from the tab.

If the same book was read on two devices, the progress entry with the newer `updatedAt` timestamp wins.

## Delete books or sign out

| Action                                                 | Effect                                                              |
| ------------------------------------------------------ | ------------------------------------------------------------------- |
| Book menu (`…`) -> Delete on the shelf                 | Confirms and permanently deletes that book from the server          |
| `/settings/` -> Sign out                               | Signs out of the current browser only; server books remain intact   |
| `/settings/` -> danger zone -> Delete all server books | Confirms and permanently deletes every book stored for that account |

Deletions cannot be undone. Browser `localStorage` preferences remain on each device.
