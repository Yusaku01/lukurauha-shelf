---
"@lukurauha/shelf": minor
---

Adds plugin settings in the EmDash admin (**Plugins → lukurauha-shelf → Settings**) so **Admin** accounts can customize or hide the heading, introduction, and book count on the shelf home page.

- **Show the shelf heading** and **Show the book count** are on by default. Turning off **Show the shelf heading** hides the heading, book count, and introduction above the published books while keeping the books themselves; turning off **Show the book count** hides the count next to both the shelf heading and **Your drafts**.
- **Shelf heading**, **Shelf introduction**, and **Book count** can be set per language (English, 日本語, and Français). **Book count** replaces `{count}` with the number (for example `{count} posts`) for both the shelf and **Your drafts**, using the same pattern for singular and plural counts.
- Empty fields keep the built-in wording for that language with no fallback from English, so existing sites keep their current appearance until an admin edits the settings.
