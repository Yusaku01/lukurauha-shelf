---
title: Add and read books
description: Add files or pasted text, turn pages, adjust Aa display settings, delete books, switch language or theme, and continue on another device.
---

Once signed in to your server, you can add books from `/` or EmDash admin, adjust reading settings per device, and continue from the same spot on another device.

## Add a book

shelf accepts `.md`, `.markdown`, `.txt`, `.html`, and `.htm` files up to 900 KB (UTF-8), with up to 500 books per account.

- **When your shelf is empty**, add controls appear directly on `/`: select **Choose a file to read**, drop a file anywhere on the page, or select **Paste text to read** to open the paste dialog, paste text, and select **Read this text**.
- **Once your shelf has at least one book**, select **Add book** in the header (`+` on narrow screens) to open the **Add book** sheet with the same file and paste controls. The sheet only adds books; it cannot delete them.
- **From EmDash admin**, open `/_emdash/admin/plugins/lukurauha-shelf/books` (**Plugins → Bookshelf**) and use **Add a book** to paste text. File upload is not available there, and adding a book in admin does not open the reader—open `/` to read it.

Adding a book from `/` converts and sanitizes the text on the server, saves it to your account, and opens page one right away.

![Narrow-screen shelf showing the plus icon button in the header to add a book](../../../assets/screenshots/en/shelf-mobile.png)

## Read and turn pages

- Turn pages by clicking or tapping the left and right edges, swiping horizontally, or using the keyboard (`ArrowLeft`, `ArrowRight`, `PageUp`, `PageDown`, `Space`, `Shift+Space`, `j`, `k`, `Home`, `End`).
- Tap the center of the page to toggle the top and bottom bars.
- Screens 1100 px and wider show a two-page spread; narrower screens show a single page.
- Select **‹ Shelf** in the top left to return to your shelf.

## Adjust display settings (Aa)

Select **Aa** in the top right of the reader (tap the center of the page first if the bars are hidden) to open **Display settings**:

- **Text size** — decrease or increase text size
- **Typeface** — **Sans** or **Serif**
- **Line spacing** — **Tight**, **Standard**, or **Relaxed**
- **Paper** — **White**, **Warm**, or **Night**

These settings are saved only in the current browser on this device.

![Reader page one with bars visible and the Aa display settings popover showing Text size, Typeface, Line spacing, and Paper](../../../assets/screenshots/en/reader-aa.png)

## Delete a book

Deletions cannot be undone and remove the book from the server on every device.

- **Delete one book on the shelf**: Select `…` on the book card, choose **Delete**, and confirm `Delete "{title}"?`.
- **Delete one book in admin**: Open `/_emdash/admin/plugins/lukurauha-shelf/books`, select **Delete**, and confirm **Delete this book?**.
- **Delete all books**: Open `/settings/`, expand **Delete books stored on this server**, and select **Delete all books on server**.

![Shelf with books showing the header Add book button and a book card action menu open on Delete](../../../assets/screenshots/en/shelf-books.png)

## Switch language and site theme

- **Language**: The UI defaults to English unless the server configures `defaultLocale: "ja"`. Switch between English and Japanese from the header on wide screens, or from `/settings/` on any screen width. Changing language does not translate or alter your books.
- **Site theme**: Open `/settings/` (the gear icon in the header) and choose **Match device**, **Light**, or **Dark** under **Site theme**.

Both site theme and language are saved in this browser only.

## Continue on another device

Any account with the `Subscriber` role or higher can open the same shelf on multiple devices:

1. Open your server URL in another browser and select **Sign in to open your shelf**.
2. Sign in with the same account to open `/` (`/_emdash/admin/login?redirect=/`).

Your books, shelf order (most recently opened first), and reading positions follow your account. When you read on more than one device, the newest reading position wins. See [Data and storage](/docs/data/) for details on what stays on the server versus each browser.
