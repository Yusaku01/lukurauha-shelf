---
title: 手元で動かす
description: プロジェクトを作成して手元で起動する手順と、既存の Astro + EmDash サイトへ追加する手順。
---

Node.js 24 以上と pnpm が必要です。

## 新しくプロジェクトを作る

1. SQLite 構成の Astro + EmDash プロジェクトを作り、開発サーバーを起動します（サイト名を指定するなら `--title "わたしの本棚"`、対話を省くなら `-y` を付けます）。

   ```sh
   pnpm create lukurauha-shelf my-shelf
   cd my-shelf
   pnpm install
   pnpm dev
   ```

2. ブラウザで `http://localhost:4321/_emdash/api/setup/dev-bypass?redirect=/` を開きます。開発用アカウントの作成、初期設定、サインインが進み、本棚（`/`）が開きます。
3. `.md`、`.txt`、`.html` のファイルを渡すか文章を貼り付けます。一ページ目が開き、「本棚」を押して戻ったときに表紙が並んでいれば完了です。

作成したプロジェクトで使う主なコマンドは次のとおりです。

| コマンド     | 内容                                                             |
| ------------ | ---------------------------------------------------------------- |
| `pnpm dev`   | 開発サーバーを起動する                                           |
| `pnpm build` | 本番向けにビルドする（Node.js standalone 出力）                  |
| `pnpm start` | ビルド済みのサーバーを起動する（`node ./dist/server/entry.mjs`） |
| `pnpm check` | Astro の型チェックを実行する                                     |

## 既存の Astro + EmDash サイトへ追加する

Astro 7 以上、EmDash 1.6 以上、`@astrojs/react` 7 以上、React 19 以上が必要です。

1. パッケージを入れます。

   ```sh
   pnpm add @lukurauha/shelf
   ```

2. `astro.config.mjs` に `shelfPlugin()` と `lukurauhaShelf()` を足します（サブパスに置く場合は `basePath` を指定します）。

   ```js title="astro.config.mjs" ins={3,14,16-18}
   import react from "@astrojs/react";
   import { defineConfig } from "astro/config";
   import lukurauhaShelf, { shelfPlugin } from "@lukurauha/shelf";
   import emdash, { local } from "emdash/astro";
   import { sqlite } from "emdash/db";

   export default defineConfig({
   	output: "server",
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

3. Astro の Live Content Layer から本を読む場合は、`src/live.config.ts` に `shelfBooks` を登録します。

   ```ts title="src/live.config.ts"
   import { shelfBooksLoader } from "@lukurauha/shelf/loader";
   import { defineLiveCollection } from "astro:content";
   import { emdashLoader } from "emdash/runtime";

   export const collections = {
   	_emdash: defineLiveCollection({ loader: emdashLoader() }),
   	shelfBooks: defineLiveCollection({ loader: shelfBooksLoader() }),
   };
   ```

自分のサーバーで公開する手順は [公開と運用](/ja/docs/self-hosting/) にあります。
