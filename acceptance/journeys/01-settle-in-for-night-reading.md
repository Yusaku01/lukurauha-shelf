---
id: settle-in-for-night-reading
site: shelf-reading
device: phone
status: ready
requires: []
---

# Settle in for night reading

This journey tests whether a reader on a phone can discover and adjust reading display preferences mid-book for comfortable night reading without losing their place.

## Bootstrap requirements

Use the `shelf-reading` profile on a phone viewport (`390x844`). The tester starts signed out on the Japanese shelf (`/`), where 『冬の手紙』 (`fuyu-no-tegami`) is published.

## Tester brief

### Persona

夜、部屋の明かりを落として布団の中でスマートフォンを読んでいる読者です。長めの文章を目が疲れないように落ち着いて読みたいと思っています。

### Goal

『冬の手紙』を開いて数ページほど読み進めたあと、暗い部屋でも読みやすいように次の三つを整えてください。

- 文字をいまより大きくする
- 小説の本のような、落ち着いた書体へ変える
- まぶしくないように暗い色の画面へ切り替える

整え終わったら設定を閉じ、さっきまで読んでいたあたりからそのまま続きを読んでください。設定を変える前と変えたあとで、読んでいた位置がどうなったかも報告してください。

### Starting knowledge

読みたい本は『冬の手紙』です。表示の変え方や、どこに設定があるかは知りません。

## Coordinator checks

- Reader display preferences live only in browser `localStorage`, so verify them from the tester's screenshots:
  - Before changing settings: a screenshot shows the reader several pages into 『冬の手紙』 with its visible page number.
  - Settings sheet: a screenshot shows the display settings opened on the 390 px phone viewport.
  - After changing settings: a screenshot shows night (dark) paper, Mincho (serif) typography, and visibly larger text than the initial reading screenshot.
  - The reading position before and after changing settings is preserved (the page number is unchanged or reflects an understandable reflow shift without jumping back to page 1, and the same passage remains nearby).
- `GET <baseUrl>/_emdash/api/content/books?limit=100` (with bearer token and `X-EmDash-Request: 1`) confirms 『冬の手紙』 remains `status: "published"`.

## Areas to observe

- Can the tester locate the display settings once the top bar has faded during reading?
- Are the paper swatches, text size controls, and typeface choices understandable without trial-and-error?
- Does changing text size, typeface, or paper keep the reader's place in the book?
- Is the night paper comfortable to read with clear contrast on a 390 px screen, and does the bottom sheet close cleanly?
