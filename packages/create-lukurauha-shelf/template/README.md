# __SHELF_TITLE__

A self-hosted reading shelf powered by Astro and EmDash (`@lukurauha/shelf`).

## Getting started

```sh
pnpm install
pnpm dev
```

1. Open `http://localhost:4321/`.
2. During development, sign in at `http://localhost:4321/_emdash/api/setup/dev-bypass?redirect=/`.
3. Upload or paste a `.md`, `.txt`, or `.html` file (up to 900 KB) to open page one.

## Customizing

- Theme tokens and typography: `src/styles/custom.css`
- Deployment adapter (`@astrojs/node` or `@astrojs/cloudflare`) and component overrides: `astro.config.mjs`
- Initial `/about` and `/privacy` seed copy: `seed/seed.json` (also editable in `/_emdash/admin`)

Documentation: `node_modules/@lukurauha/shelf/docs/` or https://shelf.lukurauha.me/
