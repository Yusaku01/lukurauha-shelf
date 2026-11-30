---
title: 設定と組み込み
description: "@lukurauha/shelf のオプション、部品の差し替え、初期シードページの編集、既存の Astro + EmDash サイトへの組み込み方。"
---

`@lukurauha/shelf` はリポジトリをフォークせずに、`astro.config.mjs` のオプションで設定や部品を変えたり、既存の Astro + EmDash サイトへ組み込んだりできます。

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

最初に作られる `/about` と `/privacy`（英語と日本語の両方を収録）は、`seed/seed.json` の `content.pages` から生成されます。新しく立てるサーバーの初期文面を変えるときは、初期設定の前に `seed/seed.json` を書き換えます。稼働中のサーバーでは管理画面の「Pages」から編集してください（[公開と運用](/ja/docs/self-hosting/#人を招待する)）。

## 既存の Astro + EmDash サイトへ追加する

Astro 7 以上、EmDash 1.6 以上、`@astrojs/react` 7 以上、React 19 以上が必要です。

まずパッケージを入れます。

```sh
pnpm add @lukurauha/shelf
```

次に `astro.config.mjs` で `output: "server"`、`trailingSlash: "ignore"`、`i18n`、`shelfPlugin()`、`lukurauhaShelf()` を設定します。サブパスに置く場合は `basePath`（例：`"/shelf"`）を指定してください。

```js title="astro.config.mjs" ins={3,9,11-16,22,24-26}
import node from "@astrojs/node";
import react from "@astrojs/react";
import lukurauhaShelf, { shelfPlugin } from "@lukurauha/shelf";
import { defineConfig } from "astro/config";
import emdash, { local } from "emdash/astro";
import { sqlite } from "emdash/db";

export default defineConfig({
	output: "server",
	adapter: node({ mode: "standalone" }),
	trailingSlash: "ignore",
	i18n: {
		defaultLocale: "en",
		locales: ["en", "ja"],
		routing: { prefixDefaultLocale: false },
	},
	integrations: [
		react(),
		emdash({
			database: sqlite({ url: "file:./data.db" }),
			storage: local({ directory: "./uploads", baseUrl: "/_emdash/api/media/file" }),
			plugins: [shelfPlugin()],
		}),
		lukurauhaShelf({
			basePath: "/shelf",
		}),
	],
});
```

Astro の Live Content Layer から本を読む場合は、`src/live.config.ts` に `shelfBooks` を登録します。

```ts title="src/live.config.ts"
import { shelfBooksLoader } from "@lukurauha/shelf/loader";
import { defineLiveCollection } from "astro:content";
import { emdashLoader } from "emdash/runtime";

export const collections = {
	_emdash: defineLiveCollection({ loader: emdashLoader() }),
	shelfBooks: defineLiveCollection({ loader: shelfBooksLoader() }),
};
```
