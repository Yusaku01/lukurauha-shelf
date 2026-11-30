# Changesets: when to add one, which bump, how to write it

A changeset decides whether a published package gets a new version, which kind of version, and what its `CHANGELOG.md` says. Write it for someone who runs lukurauha shelf and is deciding whether to upgrade, not for someone who read the pull request.

Published packages: `@lukurauha/shelf` (`packages/shelf`) and `create-lukurauha-shelf` (`packages/create-lukurauha-shelf`). Everything else (`demos/shelf`, `docs`, `e2e`, `skills`, `.github`, root tooling) is never released.

## Does this change need a changeset?

Decide per change, not per pull request.

| Change                                                                                                                                                                     | Changeset |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- |
| Behavior or UI that a reader or operator can observe changes in a published package (routes, components, styles, copy, seed pages, plugin API, options, generated project) | Yes       |
| A bug fix in a published package                                                                                                                                           | Yes       |
| `dependencies`, `peerDependencies`, `exports`, `files`, `bin`, or `engines` in a published `package.json`                                                                  | Yes       |
| A refactor with no observable change, tests, comments, types used only internally                                                                                          | No        |
| `README.md` or `CHANGELOG.md` of a package, `docs/`, `demos/`, `e2e/`, `.github/`, `skills/`, root config, `devDependencies`                                               | No        |

When unsure, add one. An unnecessary `patch` costs a version number; a missing changeset leaves a fix unreleased.

CI enforces this: a pull request that changes published package files without adding a `.changeset/*.md` fails the **Changeset** check. If the change truly needs no release, add the `no-changeset` label and say why in the pull request.

- One changeset per user-facing change. A pull request with two unrelated fixes gets two files, so each becomes its own CHANGELOG entry.
- A change that touches both packages lists both in one changeset.
- Several pull requests that ship one feature together need one changeset, in the last of them.

## Which bump?

The same rules as Astro and EmDash, which follow Semantic Versioning:

| Change                                                                                                                                                                  | Bump                                      |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| Bug fix, copy fix, small improvement, dependency update                                                                                                                 | `patch`                                   |
| New backwards-compatible feature: new option, new page, new admin capability                                                                                            | `minor`                                   |
| Breaking change: removed or renamed option or export, changed plugin ID or storage layout, changed default that alters existing sites, raised minimum Node/Astro/EmDash | `major` from 1.0; `minor` while below 1.0 |

A breaking change or significant default change needs the maintainer's approval before it is written, and a migration section in the changeset (see below).

While a package is below 1.0, a breaking change uses `minor`, because `major` would jump straight to 1.0.0. Going to 1.0 is a deliberate release, made when the options, plugin ID, and stored data format are expected to stay stable.

Where versions live: each package's `version` in its `package.json`. Nobody edits it by hand. The release pull request runs `changeset version`, which adds up the pending changesets, writes the new `version` and `CHANGELOG.md`, and deletes the changeset files; merging it publishes that version.

### Pre-releases (alpha, beta, rc)

Use a pre-release only to let people try a risky change before everyone gets it, such as a storage migration or a new required configuration. Ordinary fixes and features go straight to a normal release.

```sh
pnpm changeset pre enter beta   # versions become 0.2.0-beta.0, published under the `beta` dist-tag
# merge changes as usual; each release PR publishes the next -beta.N
pnpm changeset pre exit         # the next release PR publishes the final version under `latest`
```

`alpha` means "incomplete, may change completely", `beta` means "feature-complete, needs testing", and `rc` means "expected to ship as is". Install with `pnpm add @lukurauha/shelf@beta`; plain installs keep getting `latest`.

## How releases flow

1. A pull request with a changeset merges into `main`.
2. The Release workflow opens (or updates) one pull request, **ci: release**, that bumps versions and writes `CHANGELOG.md` from every pending changeset.
3. More merges with changesets update that same release pull request.
4. Merging the release pull request publishes to npm through trusted publishing. The next merged changeset opens a new release pull request.

## Write it as release notes

Create the file with `pnpm changeset`, or write `.changeset/<short-name>.md` directly:

```md
---
"@lukurauha/shelf": patch
---

Fixes new projects failing to build with `Could not resolve '../../plugin.js'`.
```

- Start with a present-tense verb: **Fixes**, **Adds**, **Updates**, **Removes**, **Deprecates**.
- Name what users recognize (a page, a setting, an option, a command, an error message), say who is affected, and describe the released behavior. Leave out file names, private functions, and refactors.
- Match length to impact. One sentence is enough for most patches. A feature needs what it does, how to use it, and its default.
- Breaking and default changes must be unmistakable: who is affected, previous and new behavior, and a `#### What should I do?` section with the smallest migration. Headings inside a changeset start at `####`.
- Write in English; the CHANGELOG is read on npm and GitHub.

```diff
- Updates plugin code.
+ Fixes books opened from the shelf briefly showing text from the neighboring pages.
```

```diff
- Refactors list/create/remove into helpers and adds admin route.
+ Adds a Bookshelf page to the EmDash admin (Plugins → Bookshelf) where you can list, add, and delete your own books.
```

````md
---
"@lukurauha/shelf": minor
---

Renames the EmDash plugin from `lukurauha-library` to `lukurauha-shelf`, and `libraryPlugin()` to `shelfPlugin()`.

#### What should I do?

Update `astro.config.mjs`:

```js
import lukurauhaShelf, { shelfPlugin } from "@lukurauha/shelf";
// plugins: [shelfPlugin()],
```

Existing books are stored under the old plugin ID. Before upgrading, move them in the database:

```sql
UPDATE _plugin_storage SET plugin_id = 'lukurauha-shelf' WHERE plugin_id = 'lukurauha-library';
```
````

See the [Changesets documentation](https://github.com/changesets/changesets/tree/main/docs) for the CLI itself.
