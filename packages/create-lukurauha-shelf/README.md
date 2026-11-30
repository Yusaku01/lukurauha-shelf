# create-lukurauha-shelf

Scaffold a standalone [lukurauha shelf](https://shelf.lukurauha.me/) project using Astro and EmDash. Requires Node.js 24+ and pnpm.

```sh
pnpm create lukurauha-shelf my-shelf
cd my-shelf
pnpm install
pnpm dev
```

## Usage

```sh
create-lukurauha-shelf [directory] [options]
```

- `directory` — target folder (default: `my-shelf`)
- `--title <title>` — site title (default: `lukurauha`; custom values are passed to `lukurauhaShelf({ title })`)
- `-y, --yes` — accept defaults without prompting
- `-h, --help` — show help
