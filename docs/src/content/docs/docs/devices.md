---
title: Reading across devices
description: Open your shelf from another device, pick up where you left off, and remove books.
---

Because books live on your server, signing in with the same account on another device shares your shelf and reading positions. Any EmDash account with the `Subscriber` role or higher can use the shelf.

## Open your shelf on another device

1. Open your server URL in another browser and select **Sign in to open your shelf** to go to `/_emdash/admin/login`.
2. Sign in with the same account; you return to `/`.

Your covers, reading positions, and current book appear automatically.

## When reading position saves

In `/read/`, turning a page queues a progress update (`progress`) sent to the server about 1.2 seconds after you stop turning pages. Any unsent update is flushed on `pagehide` when leaving or closing the tab.

If the same book is read on two devices, the entry with the newer `updatedAt` timestamp wins.

## Delete books or sign out

| Action                                                                                 | Effect                                                                            |
| -------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| Book menu (`…`) → **Delete** (or admin **Plugins → Bookshelf** → **Delete**)           | Confirms and permanently deletes that book from the server across every device    |
| `/settings/` → **Sign out**                                                            | Signs out this browser only; books on the server stay                             |
| `/settings/` → **Delete books stored on this server** → **Delete all books on server** | Confirms and permanently deletes every book stored for that account on the server |

Deletions cannot be undone. Browser `localStorage` settings and language cookies stay on each device.
