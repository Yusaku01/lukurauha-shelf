---
title: 公開する
description: 自分のサーバーや Cloudflare で lukurauha shelf を動かす手順。
---

lukurauha shelf の既定の構成は、Node.js + SQLite + ローカルファイルです。サーバーが 1 台あれば動きます。

## 公開する前に決めること

起動してアカウントを作る前に、次の点を確認しておきます。

- パスキーはドメインに結びつくため、最初のアカウントを作る前に公開する URL と HTTPS を決めます。あとから URL を変えると、それまでに登録したパスキーではサインインできなくなります。
- ほかの人に使ってもらう場合は、招待（[人を招待する](/ja/docs/operating/)）と紹介ページの書き換え（[見た目と紹介ページを変える](/ja/docs/customizing/)）を済ませてから案内してください。

## Node.js で動かす

Node.js 24 以上と pnpm が入ったサーバーに、作成したプロジェクトを配置した状態から進めます（作成手順は [手元で動かす](/ja/docs/getting-started/) を参照してください）。

1. プロジェクトのルートで依存関係を入れ、本番ビルドを作ります。

   ```sh
   pnpm install
   pnpm build
   ```

2. TLS を終端するリバースプロキシの後ろで動かす場合は、環境変数 `EMDASH_SITE_URL` に公開する URL を設定します。EmDash がリダイレクト先やリンクの URL を正しく組み立てるために使います。

   ```sh
   export EMDASH_SITE_URL="https://example.com"
   ```

3. ビルド済みのサーバーを起動します。

   ```sh
   pnpm start
   ```

4. 公開 URL の `/_emdash/admin` をブラウザで開き、画面の案内に従って最初のアカウントを作成します。

公開 URL のトップページでサインインし、本を開いて読めれば公開は完了です。リバースプロキシや常駐プロセスの設定は、[EmDash の Node.js デプロイガイド（外部サイト）](https://docs.emdashcms.com/deployment/nodejs/) を参照してください。

## バックアップと移行

既定の構成では、サーバーのデータは次の 2 か所に保存されます。

| データ                                         | 場所                |
| ---------------------------------------------- | ------------------- |
| アカウント、保存した本、管理画面で作ったページ | `data.db`（SQLite） |
| 管理画面からアップロードしたファイル           | `uploads/`          |

サーバーを移行するときやバックアップを取るときは、`data.db` と `uploads/` の両方をそろえて保存してください。

## Cloudflare で動かす

EmDash は Cloudflare（Workers + D1 + R2）でも動きます。shelf のプラグインはネイティブプラグインのため、`sandboxRunner` の設定はいりません。

Cloudflare 向けに切り替えるときは、プロジェクトルートの `astro.config.mjs` のアダプターを `@astrojs/cloudflare` に、`database` と `storage` を `@emdash-cms/cloudflare` の `d1()` と `r2()` に替えます。次の例は、変える行だけを示しています。

```js title="astro.config.mjs" del={1,10,14-18} ins={2-3,11,19-20}
import node from "@astrojs/node";
import cloudflare from "@astrojs/cloudflare";
import { d1, r2 } from "@emdash-cms/cloudflare";
import lukurauhaShelf, { libraryPlugin } from "@lukurauha/shelf";

export default defineConfig({
	output: "server",
	// trailingSlash と integrations 配列の react()・lukurauhaShelf() はそのまま
	adapter: node({ mode: "standalone" }),
	adapter: cloudflare(),
	integrations: [
		emdash({
			database: sqlite({ url: "file:./data.db" }),
			storage: local({
				directory: "./uploads",
				baseUrl: "/_emdash/api/media/file",
			}),
			database: d1({ binding: "DB" }),
			storage: r2({ binding: "MEDIA" }),
			plugins: [libraryPlugin()],
			toolbar: false,
		}),
		lukurauhaShelf({ customCss: ["./src/styles/custom.css"] }),
	],
});
```

使わなくなった `sqlite` と `local` の import は消してください。

パッケージの追加や D1・R2 のバインディング設定は、[EmDash の Cloudflare デプロイガイド（外部サイト）](https://docs.emdashcms.com/deployment/cloudflare/) に従って進めてください。
