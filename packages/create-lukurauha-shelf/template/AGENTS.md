# __SHELF_TITLE__ — guide for coding agents

This project runs [`@lukurauha/shelf`](node_modules/@lukurauha/shelf/README.md) on Astro + EmDash.

## Where to read the docs

- Offline docs bundled with the installed package: [`node_modules/@lukurauha/shelf/docs/README.md`](node_modules/@lukurauha/shelf/docs/README.md)
- Online AI index: https://shelf.lukurauha.me/llms.txt (full markdown: https://shelf.lukurauha.me/llms-full.txt)

## Customization entrypoints

- **Colors, typography, tokens**: Edit `src/styles/custom.css` (loaded after `@lukurauha/shelf` defaults via `customCss` in `astro.config.mjs`). Token definitions are in `node_modules/@lukurauha/shelf/src/styles/tokens.css`.
- **Header, Footer, Logo, `<head>` tags**: Pass `components: { Header, Footer, Logo, Head }` to `lukurauhaShelf(...)` in `astro.config.mjs`.
- **Mount under a sub-path** (e.g. an existing blog at `/shelf`): Set `basePath: "/shelf"` on `lukurauhaShelf(...)`.
- **About & Privacy pages**: Edit via EmDash admin at `/_emdash/admin` ("Pages"), or change initial seed copy in `seed/seed.json`.
- **Deploy to Cloudflare Workers + D1 + R2**: Replace `@astrojs/node` with `@astrojs/cloudflare` and `sqlite()`/`local()` with `d1()`/`r2()` from `@emdash-cms/cloudflare` in `astro.config.mjs` — keep `plugins: [libraryPlugin()]` and `lukurauhaShelf(...)`.

## Data rules

- Books are stored per signed-in user in EmDash plugin storage (`lukurauha-library`), never in EmDash public collections or `emdash.storage` media storage.
- Verify changes with `pnpm check` and `pnpm build`.
