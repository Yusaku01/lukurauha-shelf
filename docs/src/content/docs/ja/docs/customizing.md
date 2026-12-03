---
title: 設定と部品
description: "@lukurauha/shelf のオプション、既存コレクションの利用、部品の差し替え、初期シードの変え方。"
---

`@lukurauha/shelf` はリポジトリをフォークせずに、`astro.config.mjs` のオプションで設定や部品を変えられます。

## オプション

`lukurauhaShelf()` に指定できるオプションは次のとおりです。

| オプション        | 既定値                                                                                       | 用途                                                                                                                                          |
| ----------------- | -------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `collection`      | `"books"`                                                                                    | 本棚に並べる EmDash のコレクション名                                                                                                          |
| `fields`          | `{ title: "title", content: "content" }`                                                     | `collection` の中で題名（`string`）と本文（`portableText`）を持つフィールド名。任意で `author`（`string`）と `cover`（`image`）も指定できます |
| `title`           | `"lukurauha shelf"`                                                                          | ブラウザのタブ、フッター、EmDash のページに出るサイト名                                                                                       |
| `description`     | 言語ごとの既定文                                                                             | 既定の `<meta name="description">`                                                                                                            |
| `defaultLocale`   | `"en"`                                                                                       | 表示言語の Cookie がないときの既定の言語（`"en"`、`"ja"`、`"fr"` のいずれか）                                                                 |
| `basePath`        | `"/"`                                                                                        | 本棚のルートを置くパス（例：`"/shelf"`）                                                                                                      |
| `components`      | `{}`                                                                                         | `Header`、`Footer`、`Logo`、`Head` の差し替えコンポーネント                                                                                   |
| `fonts`           | `true`                                                                                       | Astro のフォント API で Google Fonts（Literata、Noto Sans JP、Noto Serif JP）を登録するか                                                     |
| `cmsPages`        | `"/"` では `true`、サブパスでは `false`                                                      | EmDash の `/[slug]` ルートを注入するか                                                                                                        |
| `disable404Route` | `"/"` では `false`、サブパスでは `true`                                                      | `/404` ルートを注入しない場合に `true`                                                                                                        |
| `links`           | `cmsPages` が `true` なら `{ about: "/about", privacy: "/privacy" }`、そうでなければ `false` | フッターと設定画面のリンク先（項目を `false` にすると非表示）                                                                                 |

## 既存のコレクションを本棚として読む

`collection` と `fields` に `posts` など既存の EmDash コレクションを指定すると、そのエントリーを本棚から読めます。

```js title="astro.config.mjs"
lukurauhaShelf({
	basePath: "/shelf",
	collection: "posts",
	fields: {
		title: "title",
		content: "body",
	},
});
```

EmDash 側でそのコレクションの URL パターンを `/read/{slug}`（`basePath` を指定した場合は `<basePath>/read/{slug}`、例：`/shelf/read/{slug}`）にしておくと、管理画面のプレビューボタンから読む画面が開きます。

## 部品を差し替える

`components` に自分の `.astro` コンポーネントへのパスを渡します。`Header`、`Footer`、`Logo` は既定の部品と置き換わり、`Head` は `<head>` の末尾にタグを追加します。差し替える `Header` には `{ showAddAction?: boolean }` が渡されます。

```js title="astro.config.mjs"
lukurauhaShelf({
	title: "わたしの本棚",
	components: {
		Header: "./src/components/MyHeader.astro",
		Footer: "./src/components/MyFooter.astro",
	},
});
```

## 初期シードのコレクションとページ

`seed/seed.json`（パッケージからは `@lukurauha/shelf/seed` としても参照できます）には `books` コレクション（URL パターン `/read/{slug}`）と、最初に作られる `/about`、`/privacy`（英語、日本語、フランス語を収録）の文面が入っています。新しく立てるサーバーの初期値を変えるときは初期設定の前に `seed/seed.json` を書き換え、`basePath` を設定する場合はコレクションの URL パターンも `<basePath>/read/{slug}` に合わせてください。稼働中のサーバーでは管理画面のコレクションや「ページ」（Pages）から編集します（[公開と運用](/ja/docs/self-hosting/)）。
