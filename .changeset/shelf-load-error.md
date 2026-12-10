---
"@lukurauha/shelf": patch
---

Shows a short message with a reload link on the shelf when books cannot be loaded, instead of telling readers the shelf is empty or showing writers the first-book introduction. A failure to load **Your drafts** shows the same message, and the page responds with `503` so caches and crawlers do not keep the broken view.
