---
id: read-into-chapter-two
site: shelf-reading
device: phone
status: ready
requires: []
---

# Read into chapter two

This calibration journey confirms that a first-time guest reader on a phone can open a published book and turn pages cleanly into chapter two without prior instruction.

## Bootstrap requirements

Use the `shelf-reading` profile on a phone viewport (`390x844`). The tester starts signed out on the Japanese shelf (`/`), where 『冬の手紙』 (`fuyu-no-tegami`) is published and 『みかんの下書き』 (`mikan-no-shitagaki`) is a draft.

## Tester brief

### Persona

友人から「よかったら読んでみて」とこの本棚のURLを教えてもらった読者です。スマートフォンで初めてこのサイトを開きます。使い方の説明は受けていません。

### Goal

『冬の手紙』を開いて読み進め、第二章が始まるところまでたどり着いてください。第二章の最初のひと文を、画面に表示されたまま控えて報告してください。

### Starting knowledge

友人が勧めてくれた本の題名は『冬の手紙』です。ページのめくり方や画面の操作方法は知りません。

## Coordinator checks

- The first sentence reported by the tester matches the opening sentence under `## 第二章　青い消印の封筒` in `acceptance/books/long-ja.md`:
  > 雪の降りやんだ翌朝、郵便受けの奥から出てきた薄い灰色の封筒には、見覚えのない青い消印が押してありました。
- `GET <baseUrl>/_emdash/api/content/books?limit=100` (with `Authorization: Bearer <token>` and `X-EmDash-Request: 1`) confirms `fuyu-no-tegami` is present and still has `status: "published"`.
- Unauthenticated `GET <baseUrl>/read/fuyu-no-tegami/` returns `200`, and unauthenticated `GET <baseUrl>/read/mikan-no-shitagaki/` returns `404`.
- Tester screenshots show the shelf, page one of 『冬の手紙』, intermediate reading pages, and the start of chapter two.

## Areas to observe

- Does opening the book go straight to page one without an interstitial or confirmation screen?
- How easily does the tester discover how to turn pages on a 390 px screen (edge tap, swipe, etc.)?
- After the top bar controls fade while reading, can the tester recover them if they want to check the title or go back?
- Can the tester tell where they are in the book (page progress and chapter transition) without distraction?
