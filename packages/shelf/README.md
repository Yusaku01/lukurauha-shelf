# @lukurauha/shelf

Astro integration and EmDash native plugin for **lukurauha shelf**.

Requires Node.js 24+, Astro 7+, EmDash 1.6+, `@astrojs/react` 7+, and React 19+.

## Install

```sh
pnpm add @lukurauha/shelf
# or scaffold a standalone project:
pnpm create lukurauha-shelf my-shelf
```

Add `shelfPlugin()` to `emdash({ plugins })` and `lukurauhaShelf()` to Astro `integrations`. See [Customize and integrate](https://shelf.lukurauha.me/docs/customizing/#add-to-an-existing-astro--emdash-site) for the full `astro.config.mjs` and `src/live.config.ts` setup.

## Documentation

- Offline docs: [`./docs/README.md`](./docs/README.md)
- Online docs: https://shelf.lukurauha.me/docs/
- Options and component overrides: https://shelf.lukurauha.me/docs/customizing/
- LLM index: https://shelf.lukurauha.me/llms.txt
