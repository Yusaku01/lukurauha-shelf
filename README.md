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

- Markdown, plain text, and HTML open straight to page one
- One page at a time, with per-device display settings
- Same shelf and reading position on any device signed in to your account
- Self-hosted on Astro and EmDash

## Architecture

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/readme/architecture-dark.gif">
  <img alt="The browser requests a shelf or book from Astro SSR pages; the pages read the signed-in user's books from the EmDash shelf plugin and return sanitized HTML." src="assets/readme/architecture-light.gif">
</picture>

## Documentation

Read the [docs](https://shelf.lukurauha.me/docs/) ([日本語](https://shelf.lukurauha.me/ja/docs/)) or start with [Getting started](https://shelf.lukurauha.me/docs/getting-started/).

`@lukurauha/shelf` also bundles offline Markdown docs at `node_modules/@lukurauha/shelf/docs/README.md` for local lookup and AI coding agents (see [AI coding agents](https://shelf.lukurauha.me/docs/ai-agents/) and [`llms.txt`](https://shelf.lukurauha.me/llms.txt)).

## Packages

| Package                                                   | Description                         |
| --------------------------------------------------------- | ----------------------------------- |
| [@lukurauha/shelf](packages/shelf)                        | Astro integration and EmDash plugin |
| [create-lukurauha-shelf](packages/create-lukurauha-shelf) | Project scaffolder                  |

## Development

Requires Node.js 24+ and pnpm.

```sh
pnpm install
pnpm build:packages
pnpm dev      # demo app at http://localhost:4321
pnpm verify   # format, lint, knip, typecheck, tests
```

## License

[MIT](LICENSE).
