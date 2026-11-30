---
title: 公開と運用
description: Node.js や Cloudflare Workers での公開、バックアップ、人の招待手順。
---

既定の構成は、Node.js、SQLite（`data.db`）、ローカルディスク（`uploads/`）です。サーバープロセスが 1 つあれば動きます。

:::caution
パスキーはドメインに結びつくため、最初のアカウントを作る前に公開する HTTPS の URL を決めます。あとからドメインを変えると、登録済みのパスキーではサインインできなくなります。
:::

## Node.js で動かす

Node.js 24 以上と pnpm が入ったサーバーに、作成したプロジェクト（[手元で動かす](/ja/docs/getting-started/)）を置いた状態から進めます。

1. 依存関係を入れて本番ビルドを作ります。

   ```sh
   pnpm install
   pnpm build
   ```

2. TLS を終端するリバースプロキシの後ろで動かす場合は、`EMDASH_SITE_URL` に公開する URL を設定して起動します。

   ```sh
   export EMDASH_SITE_URL="https://example.com"
   pnpm start
   ```

3. 公開 URL の `/_emdash/admin` を開き、最初の管理者アカウントを作ります。

公開 URL の `/` でサインインして本を開ければ完了です。リバースプロキシや常駐プロセスの設定は、[EmDash の Node.js デプロイガイド（外部サイト）](https://docs.emdashcms.com/deployment/nodejs/) を参照してください。

## バックアップ

Node.js 構成の永続データは、`data.db`（アカウント、保存した本、管理画面のページ）と `uploads/`（管理画面からアップロードしたファイル）の 2 か所にあります。バックアップや移行では両方をそろえて保存してください。

## Cloudflare で動かす

`@lukurauha/shelf/plugin` はネイティブプラグインのため `sandboxRunner` の設定はいりません。また `@astrojs/cloudflare` を使っているときは、`lukurauhaShelf()` が `vite.ssr.noExternal` を自動で設定します。

`astro.config.mjs` でアダプター、データベース、ストレージを切り替え、不要になった `sqlite` と `local` の import を消します。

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

パッケージの追加や D1 と R2 のバインディング設定は、[EmDash の Cloudflare デプロイガイド（外部サイト）](https://docs.emdashcms.com/deployment/cloudflare/) に従って進めてください。

## 人を招待する

アカウントは招待制です。管理画面の言語は shelf の言語切り替えかブラウザの設定に従います。招待する前に `/_emdash/admin` の「ページ」（Pages）から `about` と `privacy`（英語と日本語の両方を収録）を書き換え、運営者と連絡先、サーバーを運営する人が保存された本を技術的に読めること、バックアップ方針、終了時の扱いを明記してください。

1. `/_emdash/admin` を開き、「ユーザー」（Users）→「ユーザーを招待」（Invite User）を押します。
2. 招待する人のメールアドレスを入力し、「権限」（Role）を既定の「投稿者」（Author）から「閲覧者」（Subscriber）に変えます。
3. 「招待を送信」（Send Invite）を押します。メール送信を設定していない場合は、1 回限り有効な招待リンク（有効期限 7 日間）が表示されるのでコピーして渡します。

招待された人はリンクを開いてパスキーを登録し、`/` から自分の本棚を使えます。本を追加する前に、サーバーを運営する人がデータベースから本を読める立場にあることを伝えてください（[本とデータの置き場所](/ja/docs/data/)）。
