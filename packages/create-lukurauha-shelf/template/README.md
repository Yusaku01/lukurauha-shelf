# __SHELF_TITLE__

Self-hosted reading shelf built with Astro, EmDash, and `@lukurauha/shelf`. Requires Node.js 24+ and pnpm.

## Run locally

```sh
pnpm install
pnpm dev
```

Open `http://localhost:4321/_emdash/api/setup/dev-bypass?redirect=/` for local first-run setup (creates the dev account, applies `seed/seed.json`, signs you in, and opens `/`). `dev-bypass` is for local `pnpm dev` only; on a public HTTPS server, complete setup at `/_emdash/admin` ([Self-hosting](https://shelf.lukurauha.me/docs/self-hosting/)).

## Commands

- `pnpm dev` — start the development server
- `pnpm build` / `pnpm start` — build and run the Node.js standalone server
- `pnpm check` — run Astro type checks

Docs: [`node_modules/@lukurauha/shelf/docs/README.md`](node_modules/@lukurauha/shelf/docs/README.md) or https://shelf.lukurauha.me/docs/
