---
title: 公開する
description: 自分の Node.js サーバーや Cloudflare Workers で lukurauha shelf を動かす手順。
---

lukurauha shelf の既定の構成は、Node.js、SQLite（`data.db`）、ローカルディスク（`uploads/`）です。サーバープロセスが 1 つあれば動きます。

## 公開する前に決めること

起動してアカウントを作る前に、次の 2 点を確認しておきます。

- パスキーはドメインに結びつくため、最初のアカウントを作る前に公開する HTTPS の URL を決めます。あとからドメインを変えると、登録済みのパスキーではサインインできなくなります。
- ほかの人に使ってもらう場合は、[人を招待する](/ja/docs/operating/) を読み、`/about` と `/privacy` を書き換えてから（[部品と紹介ページを変える](/ja/docs/customizing/)）案内してください。

## Node.js で動かす

Node.js 24 以上と pnpm が入ったサーバーに、作成したプロジェクトを置いた状態から進めます（作成手順は [手元で動かす](/ja/docs/getting-started/) を参照してください）。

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

4. 公開 URL の `/_emdash/admin` をブラウザで開き、最初の管理者アカウントを作ります。

公開 URL の `/` でサインインして本を開ければ公開は完了です。リバースプロキシや常駐プロセスの設定は、[EmDash の Node.js デプロイガイド（外部サイト）](https://docs.emdashcms.com/deployment/nodejs/) を参照してください。

## バックアップと移行

既定の構成では、サーバーのデータは次の 2 か所に保存されます。

| データ                                         | 場所                |
| ---------------------------------------------- | ------------------- |
| アカウント、保存した本、管理画面で作ったページ | `data.db`（SQLite） |
| 管理画面からアップロードしたファイル           | `uploads/`          |

バックアップやサーバーの移行では、`data.db` と `uploads/` の両方をそろえて保存してください。

## Cloudflare で動かす

EmDash は Cloudflare Workers（D1 と R2）でも動きます。`@lukurauha/shelf/plugin` はネイティブプラグインのため `sandboxRunner` の設定はいりません。また `@astrojs/cloudflare` を使っているときは、`lukurauhaShelf()` が `vite.ssr.noExternal` を自動で設定します。

プロジェクトルートの `astro.config.mjs` で、アダプターを `@astrojs/cloudflare` に、`database` と `storage` を `@emdash-cms/cloudflare` の `d1()` と `r2()` に替えます。次の例は変える行を示しています。

```js title="astro.config.mjs" del={1,9,13-17} ins={2-3,10,18-19}
import node from "@astrojs/node";
import cloudflare from "@astrojs/cloudflare";
import { d1, r2 } from "@emdash-cms/cloudflare";
import lukurauhaShelf, { shelfPlugin } from "@lukurauha/shelf";

export default defineConfig({
	output: "server",
	// trailingSlash、i18n、react()、lukurauhaShelf() はそのまま残す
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
			plugins: [shelfPlugin()],
			toolbar: false,
		}),
		lukurauhaShelf(),
	],
});
```

使わなくなった `sqlite` と `local` の import は消してください。パッケージの追加や D1 と R2 のバインディング設定は、[EmDash の Cloudflare デプロイガイド（外部サイト）](https://docs.emdashcms.com/deployment/cloudflare/) に従って進めてください。
