# @lukurauha/shelf

## 0.2.1

### Patch Changes

- 3940dd9: Reduces the layout shift while Noto Sans JP and Noto Serif JP load. Astro generated metric-adjusted fallbacks for these fonts from their Japanese subsets, so Latin text rendered about twice as wide until the web font arrived. While the Japanese web fonts load, Latin text now uses system fallbacks closer to its final width, reducing visible line-wrap changes.

## 0.2.0

### Minor Changes

- f825da4: Remove the `customCss` option. The shelf no longer loads extra stylesheets, and new projects no longer include `src/styles/custom.css`. Passing `customCss` now logs a warning and is ignored; remove it from `lukurauhaShelf()` in `astro.config.mjs`. To change the look, patch the package with `pnpm patch @lukurauha/shelf`.

## 0.1.1

### Patch Changes

- c1e5d31: Fix new projects failing to build with `Could not resolve '../../plugin.js'`. The published package shipped `src/lib/server/library.ts`, which imported the unpublished `src/plugin.ts`; the plugin ID now lives in `src/lib/plugin-id.ts`. The bundled `virtual.d.ts` also stops importing the unpublished `src/options.ts`.
