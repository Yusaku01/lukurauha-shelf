---
title: 設定と部品
description: "@lukurauha/shelf のオプション、部品の差し替え、初期シードページの変え方。"
---

`@lukurauha/shelf` はリポジトリをフォークせずに、`astro.config.mjs` のオプションで設定や部品を変えられます。

## オプション

`lukurauhaShelf()` に指定できるオプションは次のとおりです。

| オプション        | 既定値                                                                                       | 用途                                                                                      |
| ----------------- | -------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `title`           | `"lukurauha shelf"`                                                                          | ブラウザのタブ、フッター、EmDash のページに出るサイト名                                   |
| `description`     | 言語ごとの既定文                                                                             | 既定の `<meta name="description">`                                                        |
| `defaultLocale`   | `"en"`                                                                                       | 表示言語の Cookie がないときの既定の言語（`"en"` または `"ja"`）                          |
| `basePath`        | `"/"`                                                                                        | 本棚のルートを置くパス（例：`"/shelf"`）                                                  |
| `components`      | `{}`                                                                                         | `Header`、`Footer`、`Logo`、`Head` の差し替えコンポーネント                               |
| `fonts`           | `true`                                                                                       | Astro のフォント API で Google Fonts（Literata、Noto Sans JP、Noto Serif JP）を登録するか |
| `cmsPages`        | `"/"` では `true`、サブパスでは `false`                                                      | EmDash の `/[slug]` ルートを注入するか                                                    |
| `disable404Route` | `"/"` では `false`、サブパスでは `true`                                                      | `/404` ルートを注入しない場合に `true`                                                    |
| `links`           | `cmsPages` が `true` なら `{ about: "/about", privacy: "/privacy" }`、そうでなければ `false` | フッターと設定画面のリンク先（項目を `false` にすると非表示）                             |

## 部品を差し替える

`components` に自分の `.astro` コンポーネントへのパスを渡します。差し替える `Header` には `{ showAddAction?: boolean }` が渡されます。

```js title="astro.config.mjs"
lukurauhaShelf({
	title: "わたしの本棚",
	components: {
		Header: "./src/components/MyHeader.astro",
		Footer: "./src/components/MyFooter.astro",
	},
});
```

## 初期シードページ

最初に作られる `/about` と `/privacy`（英語と日本語の両方を収録）は、`seed/seed.json` の `content.pages` から生成されます。新しく立てるサーバーの初期文面を変えるときは、初期設定の前に `seed/seed.json` を書き換えます。稼働中のサーバーでは管理画面の「ページ」（Pages）から編集してください（[公開と運用](/ja/docs/self-hosting/)）。
