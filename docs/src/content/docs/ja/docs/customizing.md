---
title: 見た目と紹介ページを変える
description: 配色やヘッダーなどの見た目と、「lukurauha shelf について」「データの扱い」を書き換える手順。
---

`@lukurauha/shelf` はリポジトリをフォークしなくても、`astro.config.mjs` の設定と CSS で見た目や構成を調整できます。紹介ページ（`/about`）と「データの扱い」（`/privacy`）は管理画面またはシードファイルから書き換えます。

## 色や文字の見た目を変える

`create-lukurauha-shelf` で作ったプロジェクトには `src/styles/custom.css` が用意されています。`astro.config.mjs` の `customCss` で読みこまれるため、CSS カスタムプロパティを上書きして配色や余白を変えられます。

```css title="src/styles/custom.css"
:root {
	--bg: #f4f1ea;
	--surface: #fbf9f4;
	--ink: #222624;
	--lamp: #c9812b;
	--action: #222624;
}
```

定義されているトークンの一覧は `node_modules/@lukurauha/shelf/src/styles/tokens.css` にあります。

## ヘッダー・フッター・ロゴを差し替える

ヘッダー、フッター、ロゴ、`<head>` への追加タグは、`lukurauhaShelf()` の `components` オプションで自分の `.astro` コンポーネントに差し替えられます。

```js title="astro.config.mjs"
lukurauhaShelf({
	title: "わたしの本棚",
	customCss: ["./src/styles/custom.css"],
	components: {
		Header: "./src/components/MyHeader.astro",
		Footer: "./src/components/MyFooter.astro",
	},
});
```

指定できる主なオプションは次のとおりです。

| オプション        | 既定値                                     | 用途                                                                |
| ----------------- | ------------------------------------------ | ------------------------------------------------------------------- |
| `title`           | `"lukurauha shelf"`                        | ページタイトルやフッターの名称                                      |
| `basePath`        | `"/"`                                      | 本棚を置くパス（例：`"/shelf"`）                                    |
| `customCss`       | `[]`                                       | 基本スタイルより後に読みこむ CSS ファイルの配列                     |
| `components`      | `{}`                                       | `Header`、`Footer`、`Logo`、`Head` の差し替えコンポーネント         |
| `fonts`           | `true`                                     | Google Fonts（Literata / Noto Sans JP / Noto Serif JP）を登録するか |
| `cmsPages`        | `basePath` が `"/"` なら `true`            | EmDash の `/[slug]` ルートを注入するか                              |
| `disable404Route` | `basePath` が `"/"` なら `false`           | `/404` ルートを注入しない場合に `true`                              |
| `links`           | `{ about: "/about", privacy: "/privacy" }` | フッターと設定画面のリンク先（`false` で非表示）                    |

## 紹介ページを管理画面から書き換える

すでにサーバーを動かしている場合は、EmDash の管理画面から「lukurauha shelf について」（`/about`）と「データの扱い」（`/privacy`）を編集します。管理画面の言語はブラウザの設定に従います。

1. 管理画面 `/_emdash/admin` を開いてサインインします。
2. メニューの「ページ」（Pages）を開きます。
3. `about` と `privacy` をそれぞれ開き、本文を書き換えて保存・公開します。

ブラウザで `/about` と `/privacy` を開き、書き換えた内容が表示されれば完了です。

利用者が安心して使えるよう、次の点を書いておくことをおすすめします。

- だれが運営しているかと、連絡先
- 保存された本をだれが読めるか（サーバーを運営する人が技術的に読めること）
- バックアップの方針
- サーバーの運営をやめるときの扱い

## 初期文面をファイルで変える

最初に作られる 2 つのページは、プロジェクトルートの `seed/seed.json` から生成されます。新しくサーバーを立てるときに最初から自分の文面を入れたい場合は、`seed/seed.json` の `content.pages` にある `about` と `privacy` を書き換えてください。
