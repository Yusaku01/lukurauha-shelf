---
"@lukurauha/shelf": minor
---

Adds direct draft publishing from the reader and the shelf so writers can put a draft on the public shelf without opening EmDash.

- **Reader top bar:** draft books show a **Publish** button next to **Edit**, and the top bar stays visible until the book is published. Selecting **Publish** publishes the book and reloads at `/read/<slug>/` without the preview token, removing the **Draft** badge.
- **Shelf menu:** drafts under **Your drafts** on `/` include **Publish to the shelf** above **Edit in EmDash** in the `…` menu, publishing the draft and reloading the shelf.
- **Roles:** **Author** accounts see the publish actions for their own drafts, and **Editor** and **Admin** accounts see them for any draft. **Contributor** accounts cannot publish and continue to see **Edit** and **Edit in EmDash**.
- **Draft badge fix:** the reader's **Draft** badge now reflects the entry's published status instead of the `?_preview=` query parameter, so reopening an old preview link for an already-published book no longer labels it as a draft.
