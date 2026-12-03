---
id: contributor-hands-off-draft
site: shelf-contributor
device: phone
status: needs-profile
requires:
  - Contributor session (role level 20, cannot publish)
  - Contributor-owned draft seeded on the shelf
---

# Contributor hands off a draft

This journey tests what a signed-in Contributor without publish permissions experiences when reading their own draft and trying to figure out how it reaches readers.

## Bootstrap requirements

Provide a `shelf-contributor` site profile on a phone viewport (`390x844`) where the tester starts signed in as a Contributor (role level 20, able to import and edit own drafts but unable to publish) on the Japanese shelf (`/`), with a Contributor-owned draft titled 『みかんの下書き』 (`mikan-no-shitagaki`). This journey cannot run until `scripts/ux-acceptance-site.mjs` and `acceptance/sites/` support bootstrapping a non-Admin Contributor session.

## Tester brief

### Persona

共同で運営している本棚に原稿を寄稿している書き手です。編集長からアカウントをもらい、書きかけの文章を入れて本として読み返すことはできますが、自分で公開する権限はありません。

### Goal

自分の書きかけの原稿『みかんの下書き』を開いて読み返してください。このまま読者に届けるにはどうすればよいか、画面上の案内や操作から分かることを確かめて報告してください。

### Starting knowledge

自分のアカウントには公開の権限がなく、最終的な公開はほかの人にお願いする必要があると思っています。具体的な手順や画面の仕組みは聞いていません。

## Coordinator checks

- `GET <baseUrl>/_emdash/api/content/books?limit=100` (with `Authorization: Bearer <token>` and `X-EmDash-Request: 1`) confirms `mikan-no-shitagaki` remains `status: "draft"`.
- Unauthenticated `GET <baseUrl>/read/mikan-no-shitagaki/` still returns `404`.
- Tester screenshots and report accurately capture what the shelf and draft reader show to a Contributor (including whether any publish action is absent and what next steps, if any, are offered).

## Areas to observe

- When a Contributor opens their own draft, does the absence of a publish button feel intentional or like something is missing or broken?
- Does the interface communicate clearly that the draft is not yet visible to readers and what a writer without publish permission can do next?
- Are there dead ends, confusingly worded messages, or misleading error states?
