# create-lukurauha-shelf

## 0.2.1

### Patch Changes

- 4be20c1: Updates the README and agent guide in scaffolded projects with the direct dev sign-in URL, available commands, and integration options such as `defaultLocale`.

## 0.2.0

### Minor Changes

- f825da4: Remove the `customCss` option. The shelf no longer loads extra stylesheets, and new projects no longer include `src/styles/custom.css`. Passing `customCss` now logs a warning and is ignored; remove it from `lukurauhaShelf()` in `astro.config.mjs`. To change the look, patch the package with `pnpm patch @lukurauha/shelf`.

## 0.1.1

### Patch Changes

- ecb47a7: New projects now depend on `@lukurauha/shelf@^0.1.1`, which fixes the dev server and build failing with `Could not import '../../plugin.js'`.
