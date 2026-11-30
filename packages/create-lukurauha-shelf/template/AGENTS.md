# __SHELF_TITLE__ — guide for coding agents

This project runs [`@lukurauha/shelf`](node_modules/@lukurauha/shelf/README.md) on Astro + EmDash.

## Documentation

- Offline docs bundled with the package: [`node_modules/@lukurauha/shelf/docs/README.md`](node_modules/@lukurauha/shelf/docs/README.md)
- Online LLM index: https://shelf.lukurauha.me/llms.txt (full Markdown: https://shelf.lukurauha.me/llms-full.txt)

## Entrypoints

- **Header, Footer, Logo, `<head>` tags**: Pass `components: { Header, Footer, Logo, Head }` to `lukurauhaShelf(...)` in `astro.config.mjs`.
- **Default UI language**: Pass `defaultLocale: "en" | "ja"` to `lukurauhaShelf(...)` in `astro.config.mjs` (default `"en"`).
- **Mount under a sub-path** (for example `/shelf` on an existing site): Pass `basePath: "/shelf"` to `lukurauhaShelf(...)`.
- **Live Content Layer**: `src/live.config.ts` registers the `shelfBooks` live collection via `shelfBooksLoader()`.
- **About and Privacy pages**: Edit under **Pages** in `/_emdash/admin`, or change initial seed copy in `seed/seed.json`.
- **Deploy to Cloudflare Workers + D1 + R2**: Replace `@astrojs/node` with `@astrojs/cloudflare` and `sqlite()` / `local()` with `d1()` / `r2()` from `@emdash-cms/cloudflare` in `astro.config.mjs`. Keep `plugins: [shelfPlugin()]` and `lukurauhaShelf(...)`.

## Data and verification

- Books live per signed-in user in EmDash plugin storage (`lukurauha-shelf`), never in EmDash public collections or `emdash.storage` media storage.
- Verify changes with `pnpm check` and `pnpm build`.
