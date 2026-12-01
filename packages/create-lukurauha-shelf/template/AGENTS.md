# __SHELF_TITLE__ — notes for coding agents

Astro + EmDash site using [`@lukurauha/shelf`](node_modules/@lukurauha/shelf/README.md).

- Docs: [`node_modules/@lukurauha/shelf/docs/README.md`](node_modules/@lukurauha/shelf/docs/README.md), https://shelf.lukurauha.me/llms.txt, https://shelf.lukurauha.me/llms-full.txt
- `astro.config.mjs`: configure `lukurauhaShelf(...)` (`title`, `collection`, `fields`, `defaultLocale`, `basePath`, `components`) and switch adapters (`@astrojs/node` or `@astrojs/cloudflare` with `d1()`/`r2()`). Keep `plugins: [shelfPlugin()]`. Cloudflare also needs `src/worker.ts`, `wrangler.jsonc`, and package changes; follow "Deploy on Cloudflare" in the self-hosting docs (https://shelf.lukurauha.me/docs/self-hosting/).
- `src/live.config.ts`: registers EmDash's `_emdash` live collection via `emdashLoader()`.
- `seed/seed.json`: defines the `books` collection (`/read/{slug}`) and initial `/about` and `/privacy` copy (editable under **Pages** in `/_emdash/admin`). When setting `basePath`, update the collection's URL pattern to `<basePath>/read/{slug}` so EmDash previews open the reader.
- Storage invariant: books live in the configured EmDash collection (`books` by default; published entries are public). Per-reader reading progress lives in EmDash plugin storage (`lukurauha-shelf`) — never put per-reader state in collections or `emdash.storage` media.
- Verify with `pnpm check` and `pnpm build`.
