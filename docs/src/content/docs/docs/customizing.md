---
title: Customizing
description: Configure integration options, override components, and edit /about and /privacy pages.
---

Configure components, routing, language, and metadata in `astro.config.mjs` without forking `@lukurauha/shelf`. Edit `/about` and `/privacy` from the EmDash admin or `seed/seed.json`.

## Override components

Pass Astro component entrypoints to `lukurauhaShelf()` under `components`. A custom `Header` receives `{ showAddAction?: boolean }`.

```js title="astro.config.mjs"
lukurauhaShelf({
	title: "My Shelf",
	components: {
		Header: "./src/components/MyHeader.astro",
		Footer: "./src/components/MyFooter.astro",
	},
});
```

## Integration options

| Option            | Default                                                                            | Purpose                                                                       |
| ----------------- | ---------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `title`           | `"lukurauha shelf"`                                                                | Site title shown in browser tabs, footers, and EmDash pages                   |
| `description`     | Localized default                                                                  | Default `<meta name="description">`                                           |
| `defaultLocale`   | `"en"`                                                                             | Default UI language (`"en"` or `"ja"`) when no language cookie is set         |
| `basePath`        | `"/"`                                                                              | Mount path for shelf routes (for example `"/shelf"`)                          |
| `components`      | `{}`                                                                               | Overrides for `Header`, `Footer`, `Logo`, and `Head`                          |
| `fonts`           | `true`                                                                             | Register Google Fonts (Literata, Noto Sans JP, Noto Serif JP) via Astro fonts |
| `cmsPages`        | `true` when `basePath` is `"/"`, `false` otherwise                                 | Inject EmDash-managed `/[slug]` route                                         |
| `disable404Route` | `false` when `basePath` is `"/"`, `true` otherwise                                 | Skip injecting `/404` when `true`                                             |
| `links`           | `{ about: "/about", privacy: "/privacy" }` when `cmsPages` is `true`, else `false` | Footer and settings links (set either key to `false` to hide it)              |

## Edit /about and /privacy in the admin

1. Sign in to `/_emdash/admin`.
2. Open **Pages**.
3. Edit and publish `about` and `privacy` (the seed includes both English and Japanese versions).

Open `/about` and `/privacy` in your browser to confirm the updated copy appears.

If you invite others, state clearly:

- Who operates the server and how to contact them
- Who can read stored books (that the server operator has database access)
- Backup expectations
- What happens if the server shuts down

## Change initial seed pages

Initial `/about` and `/privacy` copy comes from `seed/seed.json` (`content.pages`, with English and Japanese entries). Edit `seed/seed.json` before initial setup to change the default pages on new deployments.
