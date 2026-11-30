---
title: Customizing
description: Integration options, component overrides, and default seed pages for @lukurauha/shelf.
---

Configure `@lukurauha/shelf` in `astro.config.mjs` without forking the package.

## Integration options

| Option            | Default                                                                            | Purpose                                                                       |
| ----------------- | ---------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `title`           | `"lukurauha shelf"`                                                                | Site title in browser tabs, footers, and EmDash pages                         |
| `description`     | Localized default                                                                  | Default `<meta name="description">`                                           |
| `defaultLocale`   | `"en"`                                                                             | Default UI language (`"en"` or `"ja"`) when no language cookie is set         |
| `basePath`        | `"/"`                                                                              | Mount path for shelf routes (for example `"/shelf"`)                          |
| `components`      | `{}`                                                                               | Astro component overrides for `Header`, `Footer`, `Logo`, and `Head`          |
| `fonts`           | `true`                                                                             | Register Google Fonts (Literata, Noto Sans JP, Noto Serif JP) via Astro fonts |
| `cmsPages`        | `true` at `"/"`, else `false`                                                      | Inject EmDash `/[slug]` route                                                 |
| `disable404Route` | `false` at `"/"`, else `true`                                                      | Skip injecting `/404` when `true`                                             |
| `links`           | `{ about: "/about", privacy: "/privacy" }` when `cmsPages` is `true`, else `false` | Footer and settings links (set either key to `false` to hide)                 |

## Override components

Pass Astro component paths under `components`. A custom `Header` receives `{ showAddAction?: boolean }`.

```js title="astro.config.mjs"
lukurauhaShelf({
	title: "My Shelf",
	components: {
		Header: "./src/components/MyHeader.astro",
		Footer: "./src/components/MyFooter.astro",
	},
});
```

## Default seed pages

Initial `/about` and `/privacy` copy (English and Japanese) comes from `content.pages` in `seed/seed.json`. Edit it before initial setup to change defaults on new deployments; to update a running server, edit **Pages** in `/_emdash/admin` ([Self-hosting](/docs/self-hosting/)).
