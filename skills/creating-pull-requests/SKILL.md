---
name: creating-pull-requests
description: Prepare, write, and update pull requests for lukurauha shelf so reviewers can immediately understand the change, visual impact, and test results. Use when opening a pull request, drafting or improving a PR title or description, or checking whether a branch is ready for review.
---

# Creating pull requests for lukurauha shelf

Follow [.github/pull_request_template.md](../../.github/pull_request_template.md) so maintainers and contributors can review every change quickly without guessing what changed, how it looks, or what was verified.

## 1. Preflight before opening

1. **Check scope**: run `git status` and `git diff --stat <base>...HEAD`. Keep one focused change per PR and make sure unrelated edits or temporary files are not included.
2. **Check changeset**: run `node scripts/check-changeset.mjs <base> HEAD` and follow [writing-changesets](../writing-changesets/SKILL.md).
3. **Run verification** matching what changed:
   - Always: `pnpm verify`
   - Routes, UI, or runtime behavior: `pnpm build:packages && pnpm test:e2e`
   - Demo app or docs: `pnpm build` and/or `pnpm docs:build`
   - Docs or starter sync when needed: `pnpm sync:docs`
   - UI changes: check light and dark themes, 390 px mobile width, keyboard page turning, and `prefers-reduced-motion` (see [AGENTS.md](../../AGENTS.md)).

## 2. Title and language

- Write the PR title and description in **English** so external contributors and release history stay consistent, unless the user explicitly asks for another language.
- Use Conventional Commits for the title: `<type>(<scope>): <imperative summary>` (for example, `fix(shelf): ...`, `feat(shelf): ...`, `fix(scaffold): ...`, `docs: ...`, `chore: ...`).

## 3. Fill in the PR description

Use the sections in `.github/pull_request_template.md`:

### Summary

- Lead with **what changed and why** from a reader's, writer's, or operator's point of view.
- Highlight behavior changes, edge cases, or trade-offs a reviewer should pay attention to.
- Link related issues (`Fixes #123`, `Closes #123`) when applicable.
- Avoid dumping a raw list of edited file names without explaining their purpose.

### Screenshot/Verification

Combine visual evidence and test results under `## Screenshot/Verification`:

- **Screenshots** (required for any UI, layout, typography, theme, or docs visual change):
  - Show **Before / After** in a Markdown table (or **After** for new UI), including light/dark themes and 390 px mobile viewports when layout or styling is affected.
  - **Never** embed broken local file paths (such as `/Users/...` or `file://...`) in a GitHub PR description, and **never** commit temporary screenshot PNGs to the repository.
  - If your tool environment cannot upload images to GitHub directly, capture the screenshots locally, leave a clear placeholder in `## Screenshot/Verification` noting what to attach, share the local screenshot paths with the user so they can drag-and-drop them into GitHub, and consider opening the PR as a draft until attached.
- **Test results**:
  - Record the exact commands run and concrete outcomes as plain bullet points (for example, `pnpm verify` passed — format, lint, knip, typecheck, Vitest `42/42`; `pnpm test:e2e` passed — `12/12` Playwright specs).
  - For bug fixes, briefly state the Before/After behavior or the regression test added (see [testing-lukurauha-shelf](../testing-lukurauha-shelf/SKILL.md)).
  - Only report checks that were actually run and passed; if a relevant check was skipped or could not run locally, note why.

## 4. Open and keep updated

- Push the branch and open the PR against `main` (or the requested base branch).
- If no release is needed, note the one-line reason in the PR body and add the `no-changeset` label immediately so CI's **Changeset** check passes.
- Whenever you push follow-up commits that change behavior, test coverage, or visuals, update the PR description so it stays accurate.
