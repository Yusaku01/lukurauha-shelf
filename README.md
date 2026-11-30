<p align="center">
  <br>
  <a href="https://shelf.lukurauha.me" target="_blank" rel="noopener noreferrer">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="assets/brand/shelf-horizontal-reversed.svg">
      <source media="(prefers-color-scheme: light)" srcset="assets/brand/shelf-horizontal-lamp.svg">
      <img alt="lukurauha shelf" src="assets/brand/shelf-horizontal-lamp.svg" height="56">
    </picture>
  </a>
  <br>
  <br>
</p>
<p align="center">
  <a href="https://github.com/Yusaku01/lukurauha-shelf/actions/workflows/ci.yml"><img src="https://github.com/Yusaku01/lukurauha-shelf/actions/workflows/ci.yml/badge.svg?branch=main" alt="build status"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-1e2b27.svg" alt="MIT license"></a>
  <a href="https://shelf.lukurauha.me"><img src="https://img.shields.io/badge/docs-shelf.lukurauha.me-d9963a.svg" alt="documentation"></a>
</p>
<br>

# lukurauha shelf

> Turn long texts into a quiet book.

- 📖 Markdown, text, and HTML open straight to page one
- 🌙 One page at a time, with size, typeface, spacing, and paper tone per device
- 🔁 Same account, same shelf and reading position on every device
- 🏠 Self-hosted on your own Astro + EmDash server

## Architecture

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/readme/architecture-dark.gif">
  <img alt="The browser asks Astro SSR pages for a shelf or book; the pages ask the EmDash shelf plugin for the signed-in user's books, which are stored per user ID, and return sanitized HTML." src="assets/readme/architecture-light.gif">
</picture>

## Documentation

Start with [Getting started](https://shelf.lukurauha.me/docs/getting-started/), or browse the [docs](https://shelf.lukurauha.me/docs/) ([日本語](https://shelf.lukurauha.me/ja/docs/)).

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
