---
title: Customizing
description: Change the look, override components, configure integration options, and edit about/privacy pages.
---

You can customize layout chrome and routing through `astro.config.mjs` without forking `@lukurauha/shelf`. Edit `/about` and `/privacy` from the EmDash admin dashboard or via `seed/seed.json`.

## Colors and typography

`@lukurauha/shelf` has no option for loading your own stylesheet. The styles live inside the package, in `src/styles/` and in the `<style>` blocks of `src/components/` and `src/routes/`.

To change them, patch the package with `pnpm patch @lukurauha/shelf`. Editing `node_modules` directly is lost on the next install. A patch is not updated with the package, so check it against the new styles whenever you update `@lukurauha/shelf`.

## Override Header, Footer, Logo, or Head

Pass Astro component entrypoints to `lukurauhaShelf()` under `components`:

```js title="astro.config.mjs"
lukurauhaShelf({
	title: "My Shelf",
	components: {
		Header: "./src/components/MyHeader.astro",
		Footer: "./src/components/MyFooter.astro",
	},
});
```

Available integration options:

| Option            | Default                                    | Purpose                                                       |
| ----------------- | ------------------------------------------ | ------------------------------------------------------------- |
| `title`           | `"lukurauha shelf"`                        | Site title shown in browser tabs and footers                  |
| `basePath`        | `"/"`                                      | Mount path for shelf routes (for example `"/shelf"`)          |
| `components`      | `{}`                                       | Overrides for `Header`, `Footer`, `Logo`, and `Head`          |
| `fonts`           | `true`                                     | Register Google Fonts (Literata, Noto Sans JP, Noto Serif JP) |
| `cmsPages`        | `true` when `basePath` is `"/"`            | Inject EmDash-managed `/[slug]` route                         |
| `disable404Route` | `false` when `basePath` is `"/"`           | Skip injecting `/404` when `true`                             |
| `links`           | `{ about: "/about", privacy: "/privacy" }` | Footer and settings links (set a key to `false` to hide it)   |

## Edit /about and /privacy in the admin

1. Sign in to `/_emdash/admin`.
2. Open **Pages**.
3. Edit and publish `about` and `privacy`.

Recommended details to state clearly for invited readers:

- Who operates the server and how to contact them
- Who can read stored books (specifically that the server operator has database access)
- Backup expectations
- What happens if the server shuts down

## Change initial seed pages

Initial `/about` and `/privacy` content is seeded from `seed/seed.json`. Update `content.pages` in `seed/seed.json` before initial setup if you want custom default copy on new deployments.
