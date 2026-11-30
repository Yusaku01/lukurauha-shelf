---
title: Run locally
description: Create a lukurauha shelf project, sign in locally, add your first book, and manage books from EmDash admin.
---

Requires Node.js 24+ and pnpm.

To add `@lukurauha/shelf` to an existing Astro + EmDash site instead of creating a new project, see [Add to an existing Astro + EmDash site](/docs/customizing/#add-to-an-existing-astro--emdash-site).

## Create a project

1. Scaffold a SQLite-backed Astro + EmDash project, install dependencies, and start the development server. If you omit `my-shelf`, the CLI prompts for `Project directory (my-shelf)` and `Site title (lukurauha)`. Pass `--title "My Shelf"` to set a title, or `-y` to accept defaults.

   ```sh
   pnpm create lukurauha-shelf my-shelf
   cd my-shelf
   pnpm install
   pnpm dev
   ```

   The CLI prints the `cd`, `pnpm install`, `pnpm dev`, and local sign-in commands when scaffolding finishes.

## Sign in with the dev bypass

Opening `http://localhost:4321/` shows a sample book and a **Sign in to open your shelf** button. On a fresh database, that button redirects to the EmDash setup wizard (`/_emdash/admin/setup`). You can finish it with a passkey, but for local development the bypass URL below skips it.

Instead, open the development bypass URL in your browser:

```text
http://localhost:4321/_emdash/api/setup/dev-bypass?redirect=/
```

This endpoint runs only in `pnpm dev` (production builds return `403`). It applies the initial seed, creates the local admin account (`dev@emdash.local`), marks setup complete, signs your browser in, and redirects to `/`.

`pnpm dev` prints a banner with `?redirect=/_emdash/admin`, which opens the admin screen. Use `?redirect=/` to land directly on your shelf. The local SQLite database (`data.db`) and dev account stay on your computer and are never copied to production.

![Empty signed-in shelf with the Paste text to read dialog open showing the text box and Read this text button](../../../assets/screenshots/en/empty-shelf-paste.png)

## Add and read your first book

When your shelf has no books, the add controls appear directly on `/`.

1. Select **Choose a file to read** and pick a `.md`, `.markdown`, `.txt`, `.html`, or `.htm` file up to 900 KB (UTF-8), or drop a file anywhere on the page. Alternatively, select **Paste text to read** to open the paste dialog, paste your text, and select **Read this text**.
2. The server converts and sanitizes the text, saves it to your account, and opens page one right away.
3. Turn a page by clicking the right edge or pressing `ArrowRight`. Tap the center of the page if the top bar hides, then select **Aa** in the top right to try the display settings.
4. Select **‹ Shelf** in the top left to return to `/` and confirm the book cover appears on your shelf.

![Reader page one with top and bottom bars visible and the Aa display settings popover open](../../../assets/screenshots/en/reader-aa.png)

Once your shelf has at least one book, the **Add book** button (`+` on narrow screens) appears in the header. See [Add and read books](/docs/reading/) for all reading, display, and deletion controls.

## Manage books in EmDash admin

You can also view, paste, and delete your own books from the EmDash admin at `http://localhost:4321/_emdash/admin/plugins/lukurauha-shelf/books`.

If you navigate from `/_emdash/admin`, note that the sidebar has two **Plugins** entries: **Admin → Plugins** manages installed plugins, while the separate **Plugins** section near the bottom lists plugin pages. Select **Bookshelf** under that bottom **Plugins** section.

- The **Bookshelf** page shows only the signed-in user's own books: **Books**, **Total size**, and a table with **Title**, **Format**, **Read**, and **Last opened**.
- Under **Add a book**, you can paste text (**Title (optional)**, **Format**, **Text**, and **Add book**). File upload is not available on this page, and adding a book here does not open the reader—open `/` to read it.
- Select **Delete** on a row and confirm **Delete this book?** to remove a book permanently.

![EmDash admin showing the sidebar Plugins section with Bookshelf selected, book table, and the Add a book paste form](../../../assets/screenshots/en/admin-bookshelf.png)

## Project commands

The scaffolded `package.json` provides these scripts:

| Command      | Purpose                                               |
| ------------ | ----------------------------------------------------- |
| `pnpm dev`   | Start the development server                          |
| `pnpm build` | Build the Node.js standalone server                   |
| `pnpm start` | Run the built server (`node ./dist/server/entry.mjs`) |
| `pnpm check` | Run Astro type checks                                 |

Ready to deploy your shelf? Continue to [Put it online](/docs/self-hosting/).
