---
"@lukurauha/shelf": minor
"create-lukurauha-shelf": minor
---

Remove the `customCss` option. The shelf no longer loads extra stylesheets, and new projects no longer include `src/styles/custom.css`. Passing `customCss` now logs a warning and is ignored; remove it from `lukurauhaShelf()` in `astro.config.mjs`. To change the look, patch the package with `pnpm patch @lukurauha/shelf`.
