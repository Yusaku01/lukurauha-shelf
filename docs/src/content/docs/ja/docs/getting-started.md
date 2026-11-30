---
title: 手元で動かす
description: プロジェクトを作成して開発サーバーを起動し、本を開いて読む手順。
---

手元のパソコンで lukurauha shelf を起動し、最初の本を開いて読む手順です。

## 必要なもの

実行には次の環境が必要です。

- Node.js 24 以上
- pnpm

## 新しくプロジェクトを作る

`create-lukurauha-shelf` で SQLite 構成の Astro + EmDash プロジェクトを作ります。サイト名を指定するときは `--title "わたしの本棚"`、対話を省くときは `-y` を付けます。

1. プロジェクトを作ってディレクトリに入ります。

   ```sh
   pnpm create lukurauha-shelf my-shelf
   cd my-shelf
   ```

2. 依存関係を入れて開発サーバーを起動します。

   ```sh
   pnpm install
   pnpm dev
   ```

3. ブラウザで `http://localhost:4321/_emdash/api/setup/dev-bypass?redirect=/` を開きます。開発用アカウントの作成、初期設定、サインインが自動で進み、本棚（`/`）が開きます。

「ファイルを選んで読む」から `.md`、`.txt`、`.html` のファイルを渡すか、「貼り付けて読む」で文章を貼り付けて「この文章を読む」を押します。一ページ目が開き、「本棚」を押して戻ったときに表紙が並んでいれば完了です。

## 既存の Astro + EmDash サイトへ追加する

Astro 7 以上、EmDash 1.6 以上、`@astrojs/react` 7 以上、React 19 以上が必要です。

1. パッケージを入れます。

   ```sh
   pnpm add @lukurauha/shelf
   ```

2. `astro.config.mjs` に `shelfPlugin()` と `lukurauhaShelf()` を足します。サブパスに置く場合は `basePath` を指定します。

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

## よく使うコマンド

作成したプロジェクトで使う主なコマンドは次のとおりです。

| コマンド     | 内容                                                             |
| ------------ | ---------------------------------------------------------------- |
| `pnpm dev`   | 開発サーバーを起動する                                           |
| `pnpm build` | 本番向けにビルドする（Node.js standalone 出力）                  |
| `pnpm start` | ビルド済みのサーバーを起動する（`node ./dist/server/entry.mjs`） |
| `pnpm check` | Astro の型チェックを実行する                                     |

自分のサーバーで公開する手順は [公開する](/ja/docs/self-hosting/) にあります。
