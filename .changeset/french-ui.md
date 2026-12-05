---
"@lukurauha/shelf": minor
"create-lukurauha-shelf": minor
---

Adds French as a UI language. Readers can choose it from the header or `/settings/`, and you can make it the default with `lukurauhaShelf({ defaultLocale: "fr" })`. English stays the default. The header button that switched between English and Japanese is now a menu of the available languages.

New projects also include French **About** and **Data handling** pages and `"fr"` in their Astro `locales`. On an existing site, add `"fr"` to `i18n.locales` in `astro.config.mjs` before writing French versions of those pages in EmDash; until then, French readers see them in the default language.
