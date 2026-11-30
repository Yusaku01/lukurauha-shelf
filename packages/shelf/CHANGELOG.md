# @lukurauha/shelf

## 0.1.1

### Patch Changes

- c1e5d31: Fix new projects failing to build with `Could not resolve '../../plugin.js'`. The published package shipped `src/lib/server/library.ts`, which imported the unpublished `src/plugin.ts`; the plugin ID now lives in `src/lib/plugin-id.ts`. The bundled `virtual.d.ts` also stops importing the unpublished `src/options.ts`.
