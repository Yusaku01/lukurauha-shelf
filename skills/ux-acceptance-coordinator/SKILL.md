---
name: ux-acceptance-coordinator
description: Coordinate black-box, agent-driven UX acceptance journeys against a disposable lukurauha shelf or documentation site. Use when preparing, dispatching, verifying, or reporting a manual browser journey performed by a separate tester agent, or when turning acceptance findings into targeted UI fixes. Do not use for deterministic Playwright tests or ordinary code review.
---

# Coordinate UX acceptance testing

Run a goal-driven browser journey with a tester that has no repository context. Keep site preparation, private success checks, and product diagnosis in the coordinator context.

## Prepare the run

1. Read the selected journey in `acceptance/journeys/`.
2. Check the journey's `status` and `requires` frontmatter. If its status is `needs-profile`, report the missing bootstrap requirements and stop. Do not substitute a simpler profile or relax the journey.
3. Read its site profile in `acceptance/sites/` and the portable tester instructions in `acceptance/tester/SKILL.md`.
4. Read `device` from the journey's frontmatter (`phone` = `390x844`, `desktop` = `1280x800`).
5. Start one disposable site (only one acceptance run can be active at a time; check with `pnpm ux:site:status` if unsure):

   ```console
   pnpm ux:site:start -- --profile shelf-reading --device phone
   ```

6. Keep the run ID, start URL, viewport, locale, and run-data path (`acceptance/runs/<run-id>/run.json`, gitignored) from the command output. Never send `run.json` or its `token` to the tester.

## Isolate the tester

Create the tester outside the repository checkout. Browser control (Playwright or Chrome DevTools MCP) is required. Give the tester only:

- the contents of `acceptance/tester/SKILL.md`;
- the journey's `Tester brief` section;
- the generated start URL;
- the viewport dimensions and device type from the run (`phone` `390x844` or `desktop` `1280x800`);
- the UI language (`locale` in `run.json`, such as `ja` for Japanese);
- a writable location for its report and screenshots.

Do not give the tester `AGENTS.md`, repository skills, source files, route names, control labels, the coordinator checks, or implementation context. Do not translate the brief into tool-specific click instructions.

Agents started inside this checkout (such as `delegate_task` in T3 Code or `Agent` in Claude Code) can still read the repository, so they are **not** isolated. Do not describe them as isolated: either prepare the handoff and ask the user to launch an isolated tester outside the checkout, or — when running a same-checkout tester by explicit choice — record `tester context: shared checkout` prominently in `verdict.md`.

## Verify and report

Wait for the tester to finish or explicitly give up. Save the tester's unmodified report in `acceptance/runs/<run-id>/report.md` and keep its screenshots in the run directory without rewriting its observations.

Run all `Coordinator checks` independently **before** stopping the site (stopping removes the temporary SQLite directory):

- **Books API (preferred for shelf state)**: `GET <baseUrl>/_emdash/api/content/books?limit=100` with `Authorization: Bearer <token>` and `X-EmDash-Request: 1` (items expose `id`, `slug`, `status`, and `data.title`).
- **Guest reader surface**: unauthenticated `GET <baseUrl>/read/<slug>/` (`200` for published books, `404` for drafts without a valid `?_preview=` token).
- **SQLite fallback (only when public surfaces cannot establish the result)**: inspect `<tempDataDir>/shelf.db` for per-reader reading progress:

  ```sql
  select data from _plugin_storage where plugin_id = 'lukurauha-shelf' and collection = 'progress';
  ```

  Each row stores JSON with `userId`, `entryId`, `progress.ratio` (`0..1`), and `openedAt`.

- **Browser-only state**: reader display preferences (`lukurauha:reader` in `localStorage`) never reach the server and must be verified from the tester's screenshots.

The tester's claim is not proof of completion.

Classify the run as one of:

- `PASS`: the checks passed and the tester found no material friction.
- `PASS_WITH_FRICTION`: the checks passed and the tester found a concrete UX issue.
- `FAIL_PRODUCT`: the site remained usable, but the journey goal was not achieved.
- `FAIL_INFRASTRUCTURE`: bootstrap, browser control, or the local server prevented a meaningful attempt.
- `INCONCLUSIVE`: the available evidence cannot distinguish product and test failures.

Save the coordinator verdict in `acceptance/runs/<run-id>/verdict.md`. Report the functional result separately from UX findings, and include:

- journey ID, profile, device/viewport, locale, git revision, and isolation status (`isolated` or `shared checkout`);
- outcome classification;
- independent check results;
- path taken, failed or confusing actions, and supporting screenshot evidence.

Stop the exact run after collecting all evidence and running all checks, even when the journey fails:

```console
pnpm ux:site:stop -- <run-id>
```

Keep the site running only when the user asks to inspect it further.

## Turn findings into changes

After writing `verdict.md`, turn concrete friction findings into minimal, grounded product changes:

1. **Classify each finding against lukurauha's UI invariants** (from `AGENTS.md` and `README.md`):
   - **Page one first**: no confirmation or interstitial screens before reading.
   - **One primary action per screen**: avoid competing buttons or extra chrome.
   - **Tokens in `packages/shelf/src/styles/tokens.css`**: keep colours, typography, and motion tokens centralized.
   - **Light and dark themes**: legibility and contrast across paper surfaces and system themes.
   - **390 px width**: touch targets, spacing, sheets, and readable line lengths on phone.
   - **Keyboard page turning**: visible focus, reachable controls, and keyboard-operable sheets.
   - **`prefers-reduced-motion`**: calm transitions that respect reduced motion.
2. **Propose the smallest change** that addresses the root cause without violating another invariant or adding unnecessary chrome or copy. Separate genuine product or copy defects from tester-environment limitations.
3. **Re-run the same journey after a fix** using the same profile and device, save the new run's `report.md` and `verdict.md`, and compare the before/after outcomes and screenshots to confirm the friction is resolved without regressions.
