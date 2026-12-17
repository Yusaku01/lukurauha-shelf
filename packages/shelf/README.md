# @lukurauha/shelf

Astro integration and EmDash native plugin for **lukurauha shelf**.

Requires Node.js 24+, Astro 7+, EmDash 1.6+, `@astrojs/react` 7+, and React 19+.

## Install

```sh
pnpm add @lukurauha/shelf
# or scaffold a standalone project:
pnpm create lukurauha-shelf my-shelf
```

Add `shelfPlugin()` to `emdash({ plugins })` and `lukurauhaShelf()` to Astro `integrations`. See [Add to an existing Astro + EmDash site](https://shelf.lukurauha.me/docs/getting-started/#add-to-an-existing-astro--emdash-site) for the full `astro.config.mjs`, `src/live.config.ts`, and EmDash collection setup.

## Optional simpler passages

On Cloudflare, configure a Workers AI binding named `AI`, then open the Shelf plugin settings in EmDash, choose a model and select **Enable simpler passages**. The feature is off by default. A signed-in reader can open an AI-labelled version of a paragraph on the current page and close it to resume the original.

Cloudflare receives the selected published paragraph and the rewrite instructions. Shelf keeps the original entry intact. Shelf limits input to 2,400 characters and output to 1,024 model tokens per attempt. It allows up to 10 attempts per reader and 100 per site per UTC day. Successful results are shared across readers for the same text, model and prompt version. Old cache entries remain in plugin storage. Concurrent requests for an uncached passage can each consume an attempt.

Generated prose can change meaning, especially negation, exceptions, and uncertainty. The original remains available for comparison. A missing binding, unsupported paragraph, unavailable live revision, exhausted quota or rejected response leaves the reader on the same page.

## Documentation

- Offline docs (English): [`./docs/README.md`](./docs/README.md)
- Online docs: https://shelf.lukurauha.me/docs/ ([日本語](https://shelf.lukurauha.me/ja/docs/))
- Roles, visibility, and limits: https://shelf.lukurauha.me/docs/data/
- Options and component overrides: https://shelf.lukurauha.me/docs/customizing/
- LLM indexes: https://shelf.lukurauha.me/llms.txt (EN), https://shelf.lukurauha.me/ja/llms.txt (JA)
