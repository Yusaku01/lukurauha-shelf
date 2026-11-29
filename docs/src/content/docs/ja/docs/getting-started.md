---
title: 手元で動かす
description: プロジェクトを作成して開発サーバーを起動し、本を開いて読む手順。
---

手元のパソコンで lukurauha shelf を起動し、本を開いて読むまでの手順です。

## 必要なもの

実行には次の環境が必要です。

- Node.js 24 以上
- pnpm

## 新しくプロジェクトを作る

`create-lukurauha-shelf` で最小構成の Astro プロジェクトを作成し、開発サーバーを起動します。

1. プロジェクトを作成してディレクトリに入ります。

   ```sh
   pnpm create lukurauha-shelf my-shelf
   cd my-shelf
   ```

2. 依存関係を入れて開発サーバーを起動します。

   ```sh
   pnpm install
   pnpm dev
   ```

3. 開発用の専用 URL（`http://localhost:4321/_emdash/api/setup/dev-bypass?redirect=/`）をブラウザで開きます。開発用アカウントの作成・初期設定・サインインが自動で進み、本棚（`/`）が開きます。

「ファイルを選んで読む」から `.md`・`.txt`・`.html` のファイルを渡すか、「貼り付けて読む」で文章を貼り付けて「この文章を読む」を押します。一ページ目が開き、「本棚」を押して戻ったときに表紙が並んでいれば起動は完了です。

## 既存の Astro + EmDash サイトへ追加する

すでに Astro と EmDash で動かしているサイトに本棚を組み込む場合は、`@lukurauha/shelf` を追加します。

1. パッケージを入れます。

   ```sh
   pnpm add @lukurauha/shelf
   ```

2. `astro.config.mjs` に `libraryPlugin()` と `lukurauhaShelf()` を足します。パスを分ける場合は `basePath` を指定します。

   ```js title="astro.config.mjs" ins={2,11,13-16}
   import { defineConfig } from "astro/config";
   import lukurauhaShelf, { libraryPlugin } from "@lukurauha/shelf";
   import emdash, { local } from "emdash/astro";
   import { sqlite } from "emdash/db";

   export default defineConfig({
   	output: "server",
   	integrations: [
   		emdash({
   			database: sqlite({ url: "file:./data.db" }),
   			storage: local({ directory: "./uploads", baseUrl: "/_emdash/api/media/file" }),
   			plugins: [libraryPlugin()],
   		}),
   		lukurauhaShelf({
   			basePath: "/shelf",
   		}),
   	],
   });
   ```

3. Astro 7 の Live Content Layer から本を読む場合は、`src/live.config.ts` に `shelfBooks` を登録します。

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

作成したプロジェクトで実行できる主なコマンドは次のとおりです。

| コマンド     | 内容                                            |
| ------------ | ----------------------------------------------- |
| `pnpm dev`   | 開発サーバーを起動する                          |
| `pnpm build` | 本番向けにビルドする（Node.js standalone 出力） |
| `pnpm start` | ビルド済みのサーバーを起動する                  |
| `pnpm check` | 型チェックを実行する                            |

自分のサーバーで公開する手順は [公開する](/ja/docs/self-hosting/) にあります。
