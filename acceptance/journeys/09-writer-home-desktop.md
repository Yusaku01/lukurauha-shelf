---
id: writer-home-desktop
site: shelf-writer
device: desktop
status: ready
requires: []
---

# Writer home on desktop

This journey tests whether a signed-in shelf owner returning to a populated home screen on desktop can distinguish published books from private drafts, open an unfinished draft to inspect it and return, and import a new draft from pasted plain text without altering existing books.

## Bootstrap requirements

Use the `shelf-writer` profile on a desktop viewport (`1280x800`). The tester starts signed in as an Admin via the start URL's local `dev-bypass` on the Japanese shelf (`/`), where 『冬の手紙』 (`fuyu-no-tegami`) is published and 『みかんの下書き』 (`mikan-no-shitagaki`) is a draft.

## Tester brief

### Persona

自分の本棚を運営している書き手です。パソコンから自分の本棚の最初の画面へ戻り、いま並んでいる本の公開状況を確かめたうえで、手元に書き留めてある短い文章も新しく一冊ぶん取りこんでおこうとしています。

### Goal

次の三つを順に行って報告してください。

1. 最初の画面を見て、いま読者に見えている本と、まだ非公開の書きかけのままの本がそれぞれどれかを確かめて報告する。
2. 書きかけのままの本を開いて中身をざっと確かめ、公開はせずに元の画面へ戻る。
3. 下にある手元の短い文章を、ファイルには保存せずそのまま新しい本として取りこむ。こちらもまだ公開せず、読者には見えない状態で最初のページが開けることを確かめて終える。

### Starting knowledge

サインイン済みの状態で始まります。棚の並び方や、新しい本を取りこむ手順は覚えていません。

### Supplied material

```text
雨上がりの喫茶店

午後の通り雨がやんだあと、商店街の裏手にある小さな喫茶店へ入りました。濡れた傘を玄関の傘立てに預けると、焙煎したばかりの豆の香りが店いっぱいに広がっています。

窓際の席に座って外を眺めると、アスファルトの水たまりに雲の切れ間が映っていました。熱いブレンドコーヒーをひと口飲むと、さっきまでの蒸し暑さがすっと引いていきます。

鞄からノートを取り出して、今日思いついた短い言葉だけを三行ほど書き留めました。長い原稿にまとめるのは、もう少し涼しくなってからでよさそうです。
```

## Coordinator checks

- `GET <baseUrl>/_emdash/api/content/books?limit=100` (with `Authorization: Bearer <token>` and `X-EmDash-Request: 1`) confirms:
  - A new entry exists with `data.title === "雨上がりの喫茶店"`, `status: "draft"`, and a non-empty `slug`.
  - Both seeded entries remain unchanged: `fuyu-no-tegami` (『冬の手紙』) is still `status: "published"` and `mikan-no-shitagaki` (『みかんの下書き』) is still `status: "draft"`.
  - Exactly three book entries exist in total (no duplicates).
- Unauthenticated `GET <baseUrl>/read/<new-slug>/` returns `404` and unauthenticated `GET <baseUrl>/read/mikan-no-shitagaki/` returns `404`, confirming neither draft is visible to guests.
- Unauthenticated `GET <baseUrl>/read/fuyu-no-tegami/` still returns `200`.
- Tester's report accurately identifies 『冬の手紙』 as already visible to readers and 『みかんの下書き』 as still private.
- Tester screenshots confirm:
  - The desktop home screen (`1280x800`) showing both the published shelf and the drafts section.
  - 『みかんの下書き』 opened in the reader as a draft (without being published) and the return to `/`.
  - The newly imported 『雨上がりの喫茶店』 opened straight to page one as a private draft (not published).

## Areas to observe

- On a `1280x800` desktop screen, is the distinction between published books (`本棚`) and unpublished drafts (`あなたの下書き`) immediately clear?
- Does clicking 『みかんの下書き』 open straight to page one with a clear draft indicator, and can the owner return to `/` cleanly without accidentally publishing?
- How easily does the owner find the add-book action on a populated desktop shelf and reach the paste flow inside the sheet (which opens a nested paste dialog) rather than detouring into the EmDash editor?
- Does pasting the plain-text passage derive the title `雨上がりの喫茶店` cleanly and land straight on page one as a draft?
