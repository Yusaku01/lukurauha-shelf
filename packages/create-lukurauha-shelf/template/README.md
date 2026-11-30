# __SHELF_TITLE__

A self-hosted reading shelf built with Astro, EmDash, and `@lukurauha/shelf`.

Requires Node.js 24+ and pnpm.

## Getting started

```sh
pnpm install
pnpm dev
```

1. Open `http://localhost:4321/_emdash/api/setup/dev-bypass?redirect=/` to create the dev account, sign in, and go to `/`.
2. Choose a `.md`, `.txt`, or `.html` file or paste text (up to 900 KB) to open page one.

## Commands

- `pnpm dev` — start the development server
- `pnpm build` — build the production Node.js standalone server
- `pnpm start` — run the built server (`node ./dist/server/entry.mjs`)
- `pnpm check` — run Astro type checks

## Customizing

- Integration options, component overrides, and deployment adapter (`@astrojs/node` or `@astrojs/cloudflare`): `astro.config.mjs`
- Initial `/about` and `/privacy` copy: `seed/seed.json` (also editable under **Pages** in `/_emdash/admin`)

Documentation: `node_modules/@lukurauha/shelf/docs/` or https://shelf.lukurauha.me/
