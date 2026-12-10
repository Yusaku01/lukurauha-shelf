---
"@lukurauha/shelf": patch
---

Fixes signing out from Settings silently reloading when the request fails. **Sign out** now waits for EmDash to confirm before reloading, and stays on Settings with a retry message if logout fails.
