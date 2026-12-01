---
title: AI coding agents
description: Bundled offline docs in node_modules and llms.txt indexes for AI coding tools.
---

`@lukurauha/shelf` ships its Markdown documentation inside the npm package so AI coding tools can read local files matching your installed version without network access.

## Read docs from `node_modules`

Installing `@lukurauha/shelf` places the English Markdown guides in `node_modules/@lukurauha/shelf/docs/`. Start at `node_modules/@lukurauha/shelf/docs/README.md` for the file index.

Projects created with `pnpm create lukurauha-shelf` include an `AGENTS.md` that already points to this path. If you added `@lukurauha/shelf` to an existing Astro site, add a line to your `AGENTS.md` so coding agents find it automatically:

```md title="AGENTS.md"
- `@lukurauha/shelf` docs: `node_modules/@lukurauha/shelf/docs/README.md`
```

## Online `llms.txt` indexes

For tools that fetch documentation over HTTP, plain-text indexes and combined Markdown files are published at the following URLs.

| URL                                           | Contents                               |
| --------------------------------------------- | -------------------------------------- |
| `https://shelf.lukurauha.me/llms.txt`         | English documentation index            |
| `https://shelf.lukurauha.me/llms-full.txt`    | Full English docs (combined Markdown)  |
| `https://shelf.lukurauha.me/ja/llms.txt`      | Japanese documentation index           |
| `https://shelf.lukurauha.me/ja/llms-full.txt` | Full Japanese docs (combined Markdown) |
