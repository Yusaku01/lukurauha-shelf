---
title: 部品と紹介ページを変える
description: オプションの設定、ヘッダーなどの部品の差し替え、/about と /privacy を書き換える手順。
---

`@lukurauha/shelf` はリポジトリをフォークしなくても、`astro.config.mjs` の設定で部品、ルート、言語、メタデータを変えられます。紹介ページ（`/about`）と「データの扱い」（`/privacy`）は管理画面か `seed/seed.json` で書き換えます。

## 部品を差し替える

ヘッダー、フッター、ロゴ、`<head>` への追加タグは、`lukurauhaShelf()` の `components` オプションで自分の `.astro` コンポーネントに差し替えられます。差し替える `Header` には `{ showAddAction?: boolean }` が渡されます。

```js title="astro.config.mjs"
lukurauhaShelf({
	title: "わたしの本棚",
	components: {
		Header: "./src/components/MyHeader.astro",
		Footer: "./src/components/MyFooter.astro",
	},
});
```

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
| `cmsPages`        | `basePath` が `"/"` なら `true`、サブパスなら `false`                                        | EmDash の `/[slug]` ルートを注入するか                                                    |
| `disable404Route` | `basePath` が `"/"` なら `false`、サブパスなら `true`                                        | `/404` ルートを注入しない場合に `true`                                                    |
| `links`           | `cmsPages` が `true` なら `{ about: "/about", privacy: "/privacy" }`、そうでなければ `false` | フッターと設定画面のリンク先（項目を `false` にすると非表示）                             |

## 紹介ページを管理画面から書き換える

すでにサーバーを動かしている場合は、EmDash の管理画面から `/about` と `/privacy` を編集します。管理画面の言語は、shelf の言語切り替えかブラウザの言語設定に従います。

1. 管理画面 `/_emdash/admin` を開いてサインインします。
2. メニューの「ページ」（Pages）を開きます。
3. `about` と `privacy` をそれぞれ開き、本文を書き換えて保存して公開します（シードには英語と日本語の両方が入っています）。

ブラウザで `/about` と `/privacy` を開き、書き換えた内容が表示されれば完了です。

ほかの人を招待する場合は、次の点を書いておいてください。

- だれが運営しているかと、連絡先
- 保存された本をだれが読めるか（サーバーを運営する人がデータベースから技術的に読めること）
- バックアップの方針
- サーバーの運営をやめるときの扱い

## 初期文面をファイルで変える

最初に作られる `/about` と `/privacy` は、プロジェクトルートの `seed/seed.json`（`content.pages` に英語と日本語の両方を収録）から生成されます。新しくサーバーを立てるときに最初から自分の文面を入れたい場合は、初期設定の前に `seed/seed.json` を書き換えてください。
