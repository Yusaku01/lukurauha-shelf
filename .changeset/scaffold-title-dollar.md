---
"create-lukurauha-shelf": patch
---

Fixes `--title` values containing `$` sequences such as `$&` or `$'` being mangled in new projects, which could leave `astro.config.mjs` with the wrong title or invalid JavaScript.
