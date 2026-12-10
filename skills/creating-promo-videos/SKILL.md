---
name: creating-promo-videos
description: Create or update HyperFrames promo videos, release announcement videos (for example v0.x.0), and product introduction videos for lukurauha shelf. Use when asked in English or Japanese to produce, revise, or standardize a promo or release video for lukurauha shelf.
---

# Creating promo videos for lukurauha shelf

Produce calm, pixel-locked `1920x1080` silent promo videos built from real light-theme UI captures and animated with HyperFrames and GSAP.

## 1. Prerequisites and workspace hygiene

- Always create the HyperFrames project in a **sibling directory outside this repository** (for example `../lukurauha-shelf-v070-promo/`). Never write video sources, screenshots, or rendered MP4s inside `lukurauha-shelf`.
- Invoke the HyperFrames CLI using `hyperframes` if on `PATH`, or `node "$HOME/.agents/skills/hyperframes/scripts/plugin-cli.mjs"` (or `$HOME/.claude/skills/hyperframes/scripts/plugin-cli.mjs` if installed under Claude).
- Run `pnpm build:packages` in `lukurauha-shelf` before capturing UI so `@lukurauha/shelf` reflects the target release or branch.
- Use `@playwright/test` from this repository's `node_modules` for capture and `ffmpeg` / `ffprobe` for final MP4 inspection.

## 2. Choose the story archetype and write `SPEC.md`

Pick one of the two established story arcs, then write `SPEC.md` in the promo project directory (see [references/templates.md](references/templates.md)) before capturing screenshots or writing compositions:

- **Release highlight sandwich** (default for release announcements such as `v0.6.0` -> `v0.7.0`):
  - `intro.html` (`0.0–2.8s`): Starts at `0.0s` with the crisp Spruce book-mark (`#1e2b27`) already visible for social thumbnails, fills the warm `r` groove (`#d9963a`), wipes in the `lukurauha shelf` wordmark, and reveals a bold version label (`v0.x.0`, Literata 600, `56px`, `#1e2b27` at `top: 656px`).
  - `demo.html` (`2.8–19.2s`): `3–4` beats of `3.5–5.0s` each inside one continuous browser window showing concrete release highlights.
  - `endcard.html` (`19.2–23.0s`): Pure `lukurauha shelf` logo lockup only (no URL, CLI command, or tagline).
- **Single-flow product intro** (for general service introductions):
  - `demo.html` (`0.0–18.25s`): Opens directly on the live UI hook and walks through one end-to-end journey (open/add -> read -> customize -> publish -> shelf) across `4–5` beats.
  - `endcard.html` (`18.25–23.0s`): Pure `lukurauha shelf` logo lockup only.

Every `SPEC.md` must lock down the goal, output format, archetype, timestamped beat table, complete on-screen copy inventory, visual tokens, and capture manifest upfront.

## 3. Fixed visual, brand, and copy contract

- **Output**: `1920x1080`, `30 fps`, `~23 s` (`690 frames`), **silent** (video stream only, no BGM or SFX, tailored for muted social autoplay).
- **Palette** (from [assets/brand/README.md](../../assets/brand/README.md) and [tokens.css](../../packages/shelf/src/styles/tokens.css)):
  - Canvas ground: Birch `#ecede6`
  - Primary ink: Spruce `#1e2b27`
  - Headline accent (words only): Lamp Dark `#b0711f` (contrast-safe on Birch)
  - Logo `r`-groove accent ONLY: Lamp `#d9963a`
  - UI window backing: Paper `#f7f5ee`
- **Typography and window geometry**:
  - Headline: `Literata` 600, `64px`, `line-height: 1.2`, `letter-spacing: -0.01em`, single line (`white-space: nowrap`), `left: 160px`, `top: 50px`, `3–6` words, calm factual English copy.
  - UI window (`#demo-win`): `1600x900` at `left: 160px`, `top: 168px`, `border-radius: 20px`, `background: #f7f5ee`, `box-shadow: 0 0 0 1px rgba(30, 43, 39, 0.1), 0 40px 80px -40px rgba(30, 43, 39, 0.45)`, hosting `#demo-fit` (`1440x810`, `transform: scale(1.11111)`).
- **Brand lockup rules** ([assets/brand/README.md](../../assets/brand/README.md)):
  - Use the exact inline SVG paths from `assets/brand/shelf-horizontal-lamp.svg` (included in [references/templates.md](references/templates.md)) so browser preview and headless render match identically.
  - Never re-typeset the wordmark from a live font, never alter groove/corner geometry, never apply Lamp outside the `r` groove on the logo, never add drop shadows, outlines, gradients, stretching, or rotation, and keep clear space `>= 1/6` of mark height.
- **Copy and content guardrails**:
  - Never over-claim (for example, never claim "No account needed" for writing or publishing when sign-in is required).
  - Seed only public-domain classics (for example _Les Misérables_, _Pride and Prejudice_, _Metamorphosis_, _Walden_) and text-free 2:3 (`600x900` PNG) editorial cover art.
- **Banned**:
  - Audio tracks, BGM, or SFX
  - Browser window chrome or macOS traffic lights
  - Floating captions overlaid on top of UI screenshots
  - Feature-list bullet cards or split-screen before/after comparisons
  - Unrequested dark-mode flips (keep screenshots in light theme)
  - URLs, CLI commands, badges, or taglines on `endcard.html`

## 4. Capture real UI states and DOM coordinates

Follow [references/capture-playbook.md](references/capture-playbook.md) to drive an isolated Playwright + disposable SQLite Astro+EmDash server in `/tmp/...`:

- Capture `1440x810 @2x` (`2880x1620` PNG) in `colorScheme: "light"` with `lukurauha-theme` set to `"light"`.
- Keep the **same database and exact same book entry IDs** across state progressions (for example plain cloth -> authors -> uploaded covers) by PATCHing fields between runs so unchanged UI pixels never shift during crossfades.
- Capture all `/` shelf screenshots and shelf coordinates **before** visiting any `/read/<slug>/` page (opening a book creates reading state that inserts `Continue reading` above `.shelf` on future `/` visits).
- Save measured target bounding centers to `coords.json` and clean up `/tmp/...` as soon as captures are verified.

## 5. Compose in HyperFrames

Build `index.html`, `compositions/intro.html`, `compositions/demo.html`, and `compositions/endcard.html` from [references/templates.md](references/templates.md):

- Animate `demo.html` inside the single `#demo-cam` layer using the six GSAP helpers (`cam`, `point`, `click`, `swap`, `headIn`, `headOut`) plus direct opacity crossfades for pixel-locked in-place updates.
- Check framing math carefully:
  - When zooming onto the book grid on `/`, pick zoom and `fy` so top-right header pills are cleanly above the crop (`z: 1.62, fy: 315` keeps header buttons out of frame rather than half-sliced at the top edge).
  - When framing the two-page reader, start gently and keep vertical translation clamped at `0` (`z: 1.04 -> 1.08, fy: 385 -> 375`) so the reader top bar (`‹ Shelf`) stays intact and continuous motion prevents HyperFrames `dead_stretch` (`> 3s` static frame) warnings.

## 6. QA, render, and hand-off checklist

1. Run `check --json` via the HyperFrames CLI and confirm `errors === 0` with zero `dead_stretch` or missing-asset warnings.
2. Render PNG snapshots (`snapshot --at <sec> --json`) covering `0.0s`, intro settle, every beat's before/during/after transition, reader settle, and endcard settle. Inspect every snapshot PNG with `read_file` to catch half-clipped buttons or text, overlapping headlines, cursor offset errors, or shifting UI pixels during crossfades.
3. Render the final MP4: `render --output renders/<name>.mp4`.
4. Verify the MP4 stream with `ffprobe -v error -show_format -show_streams renders/<name>.mp4` (`1920x1080`, `30/1`, expected duration, `nb_streams=1` video only) and inspect the rendered MP4 end-to-end with `read_file`.
5. Confirm `git status --short` inside `lukurauha-shelf` is clean and no temporary `/tmp` directories or background Astro servers remain.
6. Deliver the response with a clickable link to the MP4 file, a scene-by-scene timestamp breakdown, and the full on-screen text inventory (overlaid copy + UI copy).
