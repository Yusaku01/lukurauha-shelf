# __SHELF_TITLE__ — notes for coding agents

Astro + EmDash site using [`@lukurauha/shelf`](node_modules/@lukurauha/shelf/README.md).

- Docs: [`node_modules/@lukurauha/shelf/docs/README.md`](node_modules/@lukurauha/shelf/docs/README.md), https://shelf.lukurauha.me/llms.txt, https://shelf.lukurauha.me/llms-full.txt
- `astro.config.mjs`: configure `lukurauhaShelf(...)` (`title`, `defaultLocale`, `basePath`, `components`) and switch adapters (`@astrojs/node` or `@astrojs/cloudflare` with `d1()`/`r2()`). Keep `plugins: [shelfPlugin()]`. Cloudflare also needs `src/worker.ts`, `wrangler.jsonc`, and package changes; follow "Deploy on Cloudflare" in the self-hosting docs (https://shelf.lukurauha.me/docs/self-hosting/).
- `src/live.config.ts`: registers the `shelfBooks` live collection via `shelfBooksLoader()`.
- `seed/seed.json`: initial `/about` and `/privacy` copy (also editable under **Pages** in `/_emdash/admin`).
- Storage invariant: books live per signed-in user in EmDash plugin storage (`lukurauha-shelf`), never in public collections or `emdash.storage` media.
- Verify with `pnpm check` and `pnpm build`.
