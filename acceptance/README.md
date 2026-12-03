# UX acceptance harness

Black-box, agent-driven UX acceptance testing for lukurauha shelf, focused on the reader (`/read/<slug>/`) and secondarily on the documentation site (`shelf.lukurauha.me`).

A coordinator starts a disposable local site, hands only a goal-driven brief and start URL to a separate tester agent with browser control, and then verifies the resulting state independently.

## Layout

- `sites/` — site profiles (`shelf-empty`, `shelf-reading`, `shelf-writer`, `docs`) defining target app, locale, starting role, and seeded books.
- `books/` — seed Markdown books (`long-ja.md`, `short-draft-ja.md`) imported when starting a shelf profile.
- `journeys/` — user journeys (`00`–`07`) plus `_template.md`. Each journey separates the `Tester brief` from private `Coordinator checks`.
- `tester/SKILL.md` — portable black-box instructions given to the tester agent.
- `runs/` — gitignored per-run artifacts (`run.json`, `server.log`, `report.md`, `verdict.md`, and screenshots).

## Commands

Start a disposable site on a random `127.0.0.1` port (only one run can be active at a time):

```console
pnpm ux:site:start -- --profile shelf-reading --device phone
```

Supported `--device` values are `phone` (`390x844`, default) and `desktop` (`1280x800`). Shelf profiles run `demos/shelf` against a temporary SQLite database; the `docs` profile serves `docs`.

Check or stop the active run:

```console
pnpm ux:site:status
pnpm ux:site:stop -- <run-id>
```

Stopping removes the temporary SQLite directory while keeping `acceptance/runs/<run-id>/`.

## Running a journey

Follow [skills/ux-acceptance-coordinator/SKILL.md](../skills/ux-acceptance-coordinator/SKILL.md) to prepare a run, isolate the tester, run independent checks, record `verdict.md`, and turn findings into minimal UI fixes.
