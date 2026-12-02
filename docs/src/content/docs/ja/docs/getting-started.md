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

2. ブラウザで `http://localhost:4321/_emdash/api/setup/dev-bypass?redirect=/` を開きます。開発用アカウントの作成と `seed/seed.json` の適用（`books` コレクションと `/about`、`/privacy` ページの作成）、サインインが進み、本棚（`/`）が開きます。
3. `.md` か `.txt` のファイルを渡すか文章を貼り付けます（「EmDash のエディタで書く」から作ることもできます）。一ページ目が下書きとして開くので、上のバーの「公開する」（または「本棚」へ戻って「あなたの下書き」の「…」→「本棚に公開する」）から公開し、本棚に並ぶことを確かめれば完了です。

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

2. `astro.config.mjs` に `shelfPlugin()` と `lukurauhaShelf()` を足します。サブパスに置くときは `basePath`、既存のコレクションを読むときは `collection` と `fields` を指定します（[設定と部品](/ja/docs/customizing/)）。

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

3. `src/live.config.ts` には EmDash 標準の `_emdash` コレクションだけを残します（shelf 専用のローダーはいりません）。

   ```ts title="src/live.config.ts"
   import { defineLiveCollection } from "astro:content";
   import { emdashLoader } from "emdash/runtime";

   export const collections = {
   	_emdash: defineLiveCollection({ loader: emdashLoader() }),
   };
   ```

4. EmDash に指定したコレクション（既定は `books`）を用意します。管理画面（`/_emdash/admin`）で作るか `@lukurauha/shelf/seed` を適用するか、すでにある `posts` などのコレクションを `collection` オプションで指定します。
   - フィールド：必須の `string`（既定は `title`）と、`portableText`（既定は `content`）。
   - サポート：`drafts` と `preview`（必要なら `revisions`、`seo`）。
   - URL パターン：`/read/{slug}`。`basePath` を指定した場合は `<basePath>/read/{slug}`（例：`/shelf/read/{slug}`）にすると、管理画面のプレビューボタンから読む画面が開きます。

## 0.2 からの移行

本の保存先が EmDash のコレクションになり、`@lukurauha/shelf/loader` はなくなりました。既存のサイトを上げるときは次の手順で移します。

1. `src/live.config.ts` から `shelfBooks` と `shelfBooksLoader` を消し、`_emdash` だけを残します。
2. 上の手順 4 のとおり、管理画面で `books` コレクションを作るか、`collection` と `fields` で既存のコレクションを指定します。
3. 以前のプラグインに保存していた本は自動で移りません。残したい本はコレクションのエントリーとして入れ直してください。
4. サイトの公開範囲を見直します。公開された本はサインインせずに読めるため、非公開のままにしたい場合は下書きのままにするか Cloudflare Access などでサイト全体を制限してください。

自分のサーバーで公開する手順は [公開と運用](/ja/docs/self-hosting/) にあります。
