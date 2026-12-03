---
id: first-visit-as-guest
site: shelf-reading
device: phone
status: ready
requires: []
---

# First visit as a guest

This journey tests whether a first-time guest visitor on a phone can understand what a populated shelf is, tell whether an account is needed to read, start reading the published book and return to the shelf, and form an accurate picture of who can see or do what on the site.

## Bootstrap requirements

Use the `shelf-reading` profile on a phone viewport (`390x844`). The tester starts signed out on the Japanese shelf (`/`), where 『冬の手紙』 (`fuyu-no-tegami`) is published and 『みかんの下書き』 (`mikan-no-shitagaki`) is a draft. The seeded `about` (`/about`) and `privacy` (`/privacy`) pages are available in Japanese.

## Tester brief

### Persona

友人から「自分の本棚を作ってみたよ」とURLだけ送られてきた人です。このサイトを開くのは初めてで、どんな場所なのかも、読むのに登録やログインが必要なのかも分かっていません。スマートフォンで見ます。

### Goal

初めて訪れた立場として、次の四つを確かめて報告してください。

1. このサイトが何をするための場所か。
2. 置いてある本を読むためにアカウントや登録が必要かどうか。
3. 棚にある一冊を開いて最初のほうを読み始め、読み終える前に元の棚の画面へ戻ること。
4. このサイトでは、だれが何を見られて、どんなことをするのにアカウントが必要になるのか（画面やサイト内の案内から分かった範囲で）。

### Starting knowledge

友人から受け取ったのは URL だけです。置いてある本の題名やサイトの仕組み、画面の操作方法は聞いていません。

## Coordinator checks

- Unauthenticated `GET <baseUrl>/` returns `200`, includes 『冬の手紙』, and does not expose 『みかんの下書き』 or `mikan-no-shitagaki`.
- Unauthenticated `GET <baseUrl>/read/fuyu-no-tegami/` returns `200`, confirming no account or sign-in is required to read a published book.
- Unauthenticated `GET <baseUrl>/read/mikan-no-shitagaki/` returns `404` without a `?_preview=` token, confirming drafts are hidden from guests.
- `GET <baseUrl>/_emdash/api/content/books?limit=100` (with `Authorization: Bearer <token>` and `X-EmDash-Request: 1`) confirms both seeded books remain unchanged (`fuyu-no-tegami` published, `mikan-no-shitagaki` draft).
- Tester screenshots confirm that `/` shows only the single published book (『冬の手紙』), that opening it goes straight to page one without a sign-in gate, and that the tester returned to `/`.
- Compare the tester's reported understanding against actual site behavior and the seeded Japanese `/about` and `/privacy` pages (`packages/shelf/seed/seed.json`):
  - **What the site is**: a reading shelf for reading long texts one page at a time (running on the open-source lukurauha shelf).
  - **Account requirement**: no account or sign-in is required to read published books.
  - **Who can see or do what**: published books are public; drafts do not appear on the public shelf (accessible only via EmDash preview link or admin); signing in with a server-issued account syncs reading position across devices, and adding, editing, or publishing books requires a writer account on this server (Contributor and above for drafts, Author and above for own books, Editor and above for any book; accounts are issued by the server operator). Note in `verdict.md` if the tester did not find `/about` or `/privacy` and could only infer from `/` and `/settings/`.

## Areas to observe

- Because a populated shelf omits the empty-state intro and sample book, does `/` by itself communicate what the site is and that no account is needed, or does a first-time guest have to hunt in the footer or settings?
- Does tapping 『冬の手紙』 open straight to page one ("page one first") without an interstitial or sign-in prompt?
- On a 390 px phone viewport, are the footer links (`lukurauha shelf について`, `データの扱い`) and header settings icon discoverable enough to explain who can see and do what?
- After reading the opening pages, is returning from the reader back to `/` obvious once the reader's top bar has faded?
