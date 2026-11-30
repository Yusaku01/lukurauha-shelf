---
name: writing-changesets
description: Decide whether a lukurauha shelf change needs a changeset, pick the bump (patch/minor/major, pre-releases), and write the entry as user-facing release notes. Use after any change to packages/shelf or packages/create-lukurauha-shelf, when preparing a pull request or release, when the CI "Changeset" check fails, or when asked to write, review, or fix a changeset or CHANGELOG entry.
---

# Writing changesets for lukurauha shelf

The rules live in [.changeset/README.md](../../.changeset/README.md). Read it once per session; this skill is the procedure.

## 1. Decide

List the files the change touches (`git diff --name-only <base>...HEAD`). Run the same check CI runs:

```sh
node scripts/check-changeset.mjs <base-sha> HEAD
```

- It passes with "no changeset needed": stop. Mention "no release needed" in the PR description.
- It lists files: a changeset is needed unless every listed change is invisible to users (a pure refactor). In that rare case, do not add one; the PR needs the `no-changeset` label and a one-line reason.

## 2. Group

One changeset per user-facing change. Split unrelated fixes into separate files. A change to both packages is one file listing both. Name files for the change (`.changeset/reader-flicker.md`), not for the date.

## 3. Bump

Same rules as Astro and EmDash: fix or small improvement → `patch`; new backwards-compatible feature → `minor`; breaking → `major`, but `minor` while the package is below 1.0 (it is now). Breaking means existing sites need action after upgrading: renamed or removed options/exports, plugin ID or stored data changes, defaults that change existing behavior, higher minimum Node/Astro/EmDash. Ask the user before writing a breaking or default change. Never `major` below 1.0, and never edit `version` in `package.json` by hand; the release pull request does that. Use pre-release mode only when the user asks for a beta/alpha.

## 4. Write

Follow "Write it as release notes" in `.changeset/README.md`:

- First sentence: present-tense verb + what users notice + who is affected.
- No file names, functions, or refactor descriptions.
- Breaking/default changes: previous vs new behavior and a `#### What should I do?` section with the smallest migration.
- English. Headings start at `####`.

## 5. Check

- Frontmatter package names are exactly `"@lukurauha/shelf"` or `"create-lukurauha-shelf"`.
- `pnpm changeset status` lists the expected bumps.
- Re-read the entry as someone upgrading: would they know whether it matters to them?
