<p align="center">
  <a href="https://shelf.lukurauha.me" target="_blank" rel="noopener noreferrer">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="assets/brand/shelf-horizontal-reversed.svg">
      <source media="(prefers-color-scheme: light)" srcset="assets/brand/shelf-horizontal-lamp.svg">
      <img alt="lukurauha shelf" src="assets/brand/shelf-horizontal-lamp.svg" height="56">
    </picture>
  </a>
</p>
<p align="center">
  <a href="https://github.com/Yusaku01/lukurauha-shelf/actions/workflows/ci.yml"><img src="https://github.com/Yusaku01/lukurauha-shelf/actions/workflows/ci.yml/badge.svg?branch=main" alt="build status"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-1e2b27.svg" alt="MIT license"></a>
  <a href="https://shelf.lukurauha.me"><img src="https://img.shields.io/badge/docs-shelf.lukurauha.me-d9963a.svg" alt="documentation"></a>
</p>

# lukurauha shelf

> Turn long texts into a quiet book.

- Published books open without signing in, one page at a time (or a two-page spread on wide screens), with per-device display settings
- Signed-in writers (**Contributor** or higher) can choose a `.md` or `.txt` file or paste text to save an EmDash draft and open straight to page one, or jump to the EmDash editor to write directly; **Author** and **Editor** accounts can publish from the reader, **Your drafts**, or EmDash
- Books live in an EmDash collection (`books` by default, or any existing collection); reading position stays in the browser and syncs across signed-in devices
- Self-hosted on Astro and EmDash (Node.js + SQLite or Cloudflare Workers + D1/R2)

## Start your own shelf

Requires Node.js 24+ and pnpm.

```sh
pnpm create lukurauha-shelf my-shelf
cd my-shelf
pnpm install
pnpm dev
```

After `pnpm dev` starts, follow [Getting started](https://shelf.lukurauha.me/docs/getting-started/) for local first-run setup (`dev-bypass`) and adding and publishing your first book.

- Already have an Astro + EmDash site? Install `@lukurauha/shelf` and follow [Add to an existing Astro + EmDash site](https://shelf.lukurauha.me/docs/getting-started/#add-to-an-existing-astro--emdash-site).
- Ready to deploy over HTTPS? See [Self-hosting](https://shelf.lukurauha.me/docs/self-hosting/).

## Documentation

Read the [docs](https://shelf.lukurauha.me/docs/) ([日本語](https://shelf.lukurauha.me/ja/docs/)), including [Data and storage](https://shelf.lukurauha.me/docs/data/) (roles, visibility, and limits) and [Customizing](https://shelf.lukurauha.me/docs/customizing/).

`@lukurauha/shelf` also bundles offline English Markdown docs at `node_modules/@lukurauha/shelf/docs/README.md` for local lookup and AI coding agents (see [AI coding agents](https://shelf.lukurauha.me/docs/ai-agents/) and [`llms.txt`](https://shelf.lukurauha.me/llms.txt)).

## Architecture

Astro SSR routes read published books from the configured EmDash collection (and drafts via EmDash preview links) and render Portable Text at `/read/<slug>/`. Signed-in writers can import `.md` and `.txt` from the shelf UI — converted to Portable Text in the browser and saved as drafts through EmDash's content API — or write directly in the EmDash editor. The `lukurauha-shelf` EmDash native plugin stores per-reader reading progress for signed-in accounts, while browsers keep local progress in `localStorage`.

## Repository development

To work on this monorepo itself (requires Node.js 24+ and pnpm):

| Package                                                   | Description                         |
| --------------------------------------------------------- | ----------------------------------- |
| [@lukurauha/shelf](packages/shelf)                        | Astro integration and EmDash plugin |
| [create-lukurauha-shelf](packages/create-lukurauha-shelf) | Project scaffolder                  |

```sh
pnpm install
pnpm build:packages
pnpm dev      # demo app at http://localhost:4321
pnpm docs:dev # documentation site
pnpm verify   # format, lint, knip, typecheck, tests
```

## License

[MIT](LICENSE).
