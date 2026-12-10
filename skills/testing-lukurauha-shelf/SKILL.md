---
name: testing-lukurauha-shelf
description: Choose, write, and review automated regression tests for lukurauha shelf. Use when planning coverage, fixing a bug, changing an established Shelf behavior, or assessing whether a Vitest or Playwright test would catch a real regression.
---

# Test lukurauha shelf behavior

## Choose the regression to protect

Read the [repository invariants](../../AGENTS.md) and the nearest existing tests. Identify a plausible failure, who would notice it, and the missing assertion. Extend an existing case if it already sets up the same journey.

Prioritize stable behavior even while Shelf is at 0.x. On a public shelf, guests can read published books and need a valid preview link to read drafts. Publishing respects role and ownership. Reading progress belongs to the reader and can be resumed. Import opens the first page directly. Use the current contract and existing coverage to decide which of these needs a test.

## Use the smallest layer that can observe the outcome

| Layer                            | Use it for                                                                                                                                                                                                                |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Package Vitest unit tests        | Deterministic results of a Shelf transformation, validation, or decision that can be exercised independently.                                                                                                             |
| Package Vitest integration tests | Interactions across Shelf components or persistence and authorization involving stored data. Use real isolated SQLite when storage behavior is under test.                                                                |
| Playwright in `e2e/`             | Journeys that span the browser, Astro, and EmDash, such as importing, publishing, or resuming a book. Use the disposable demo database and a fresh browser context when cookies or local storage could hide a regression. |

Reuse existing fixtures and setup. Assert a result visible at the chosen boundary, such as rendered book content, which actions are available to each role, or which page a fresh session resumes on. Seed only the state the test requires. Await the outcome with Playwright assertions or relevant request completion and use independent test data where a case changes saved state.

## Prove the assertion

For a bug fix, show that the test fails for the reported behavior on the unfixed code when practical. For coverage of existing behavior, identify the concrete regression that would fail the assertion. Where feasible, make a small reversible change in an isolated workspace to demonstrate that failure and rerun after restoring the implementation.

Avoid tests that pin private functions, config literals, markup or CSS classes without checking their effect, or the exact calls just introduced by an implementation. Keep the code under test real. A fixture or stub can supply boundary input, but the test has to derive its result from Shelf behavior. Leave third-party behavior to the dependency's own tests unless Shelf's integration can break the outcome.

Investigate a failing assertion before changing it. When a stable automated check is impractical, record how the behavior was reproduced and what was verified.

## Run the checks

- Use `pnpm test` for package tests covered by CI and the pre-push hook.
- Run `pnpm build:packages` before `pnpm test:e2e` on a fresh checkout or after changing built package code. The browser suite has its own CI job.
- Use `pnpm verify` for the complete package verification path. For a manual browser journey reviewed by a tester agent, use [ux-acceptance-coordinator](../ux-acceptance-coordinator/SKILL.md).

Adapted from the [EmDash testing guide](https://github.com/emdash-cms/emdash/blob/main/AGENTS.md#testing).
