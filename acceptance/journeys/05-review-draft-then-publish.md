---
id: review-draft-then-publish
site: shelf-writer
device: phone
status: ready
requires: []
---

# Review a draft and publish it

This journey tests whether a signed-in writer on a phone can locate an existing unfinished draft on the shelf, read through it, and publish it for readers.

## Bootstrap requirements

Use the `shelf-writer` profile on a phone viewport (`390x844`). The tester starts signed in as an Admin via the start URL's local `dev-bypass` on the Japanese shelf (`/`), where 『冬の手紙』 (`fuyu-no-tegami`) is published and 『みかんの下書き』 (`mikan-no-shitagaki`) is a draft.

## Tester brief

### Persona

以前に書きかけてそのままにしていた短い文章を思い出した書き手です。スマートフォンから本棚を開き、中身を読み返したうえで、そのまま公開しようとしています。

### Goal

本棚から書きかけのままになっている『みかんの下書き』を見つけて開き、最後まで目を通してください。そのあと、ほかの読者にも読める状態にしてください。

### Starting knowledge

探している文章の題名は『みかんの下書き』です。下書きが本棚のどこに並ぶか、どの画面から公開できるかは覚えていません。

## Coordinator checks

- `GET <baseUrl>/_emdash/api/content/books?limit=100` (with `Authorization: Bearer <token>` and `X-EmDash-Request: 1`) confirms the seeded `mikan-no-shitagaki` entry (`id` matching `run.json`) now has `status: "published"`.
- Unauthenticated `GET <baseUrl>/read/mikan-no-shitagaki/` returns `200`, and the response body contains text from `acceptance/books/short-draft-ja.md` (for example, `冬の居間のテーブルに、小さな籠に入ったみかんが置いてあると`).
- `fuyu-no-tegami` remains `status: "published"`, and no duplicate book entry was created.
- Tester screenshots show the draft located on the shelf, read in the reader, and confirmed in its published state.

## Areas to observe

- Can the tester locate an unpublished draft on a 390 px shelf and clearly tell it apart from published books?
- Does opening the draft go straight to page one in the reader?
- Does the reader clearly signal that the draft is not yet visible to readers and surface a single clear publish action?
- After publishing, is it clear that the book is now publicly readable?
