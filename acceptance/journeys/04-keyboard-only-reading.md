---
id: keyboard-only-reading
site: shelf-reading
device: desktop
status: ready
requires: []
---

# Keyboard-only reading

This journey tests whether a reader who cannot use a mouse can open a book, turn pages, enlarge the text, dismiss display settings, and return to the shelf using only the keyboard.

## Bootstrap requirements

Use the `shelf-reading` profile on a desktop viewport (`1280x800`). The tester starts signed out on the Japanese shelf (`/`), where 『冬の手紙』 (`fuyu-no-tegami`) is published.

## Tester brief

### Persona

手首の不調のため、今日はマウスやトラックパッドをいっさい使わず、キーボードだけでパソコンを操作している読者です。

### Goal

キーボード操作だけを使って『冬の手紙』を開き、最初の五ページ分ほどを読み進めてください。途中で文字をいまより大きくしてから設定を閉じ、最後にまたキーボードだけで本棚の画面へ戻ってください。このあいだ、クリックやポインタ操作は使わないでください。

### Starting knowledge

マウスは使えません。このサイト独自のキーボード操作は事前に知らされていません。

## Coordinator checks

- Verify from the tester's screenshots and action log:
  - The tester opened 『冬の手紙』 from the shelf using keyboard input only.
  - Screenshots show progression across at least the first five pages (or desktop spreads reaching page 5 or beyond).
  - Screenshots show the display settings opened, the text size visibly increased, and the settings closed via keyboard.
  - The final screenshot shows the tester back on the shelf (`/`), reached via keyboard only.
- `GET <baseUrl>/_emdash/api/content/books?limit=100` (with bearer token and `X-EmDash-Request: 1`) confirms the shelf contents are unchanged.

## Areas to observe

- Is keyboard focus clearly visible at every step on both the shelf and the reader?
- How easily can the tester discover how to turn pages by keyboard without hints?
- Can the tester reach, operate, and close the display settings solely with the keyboard (including when top-bar controls have faded)?
- Are there focus traps, unreachable controls, or focus losses after closing settings or turning pages?
