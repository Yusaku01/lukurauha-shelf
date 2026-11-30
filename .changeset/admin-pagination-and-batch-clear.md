---
"@lukurauha/shelf": patch
---

Paginates the EmDash admin Bookshelf table in chunks of 50 books so large shelves stay within Block Kit rendering limits, and batches book deletions in the clear route with `deleteMany` to avoid hitting database query limits when clearing large shelves.
