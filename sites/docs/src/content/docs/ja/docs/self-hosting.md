---
title: 公開と運用
description: Node.js や Cloudflare Workers での公開、バックアップ、アクセス制限、人の招待手順。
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

3. 公開する HTTPS の URL で `/_emdash/admin` を開き、最初の管理者アカウントを作ります（本番ビルドでは `dev-bypass` は無効です）。

公開 URL の `/` でサインインして本を追加し、読む画面、「あなたの下書き」、または `/_emdash/admin` から公開して読めれば完了です。公開された本はサーバーへ届く人ならサインインせずに読めるため、Node.js のサーバーを限られた人だけに絞りたい場合は、リバースプロキシの認証や閉じたネットワークの後ろに置いてください。リバースプロキシや常駐プロセスの設定は、[EmDash の Node.js デプロイガイド（外部サイト）](https://docs.emdashcms.com/deployment/nodejs/) を参照してください。

## バックアップ

Node.js 構成の永続データは、`data.db`（アカウント、本やページを含む EmDash のコレクション、読んだ位置）と `uploads/`（管理画面からアップロードしたファイル）の 2 か所にあります。バックアップや移行では両方をそろえて保存してください。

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

Cloudflare 用のパッケージを入れ、`@astrojs/node` を外します。

```sh
pnpm add @astrojs/cloudflare @emdash-cms/cloudflare kysely
pnpm add -D wrangler @cloudflare/workers-types
pnpm remove @astrojs/node
```

pnpm が `esbuild` や `workerd` のビルドスクリプトを実行しなかったと表示した場合は、`pnpm-workspace.yaml` の `allowBuilds` などで許可してください。Wrangler はこの 2 つを使います。

Worker の入口を追加します。EmDash の Worker をそのまま書き出すだけで、定期実行（cron）の処理もここに含まれます。

```ts title="src/worker.ts"
export { default } from "@emdash-cms/cloudflare/worker";
```

次に `wrangler.jsonc` を追加します。shelf に必要なのは `DB`、`MEDIA`、cron の 3 つです。`worker_loaders`（`LOADER`）はサンドボックスのプラグインでしか使わないため入れません。EmDash のテンプレートにある Durable Object の `EMDASH_ROOMS` はなくても動き、その場合は管理画面の編集が 1 人ずつになります。

```jsonc title="wrangler.jsonc"
{
	"name": "my-shelf",
	"main": "./src/worker.ts",
	"compatibility_date": "2026-02-24",
	"compatibility_flags": ["nodejs_compat"],
	"d1_databases": [{ "binding": "DB", "database_name": "my-shelf" }],
	"r2_buckets": [{ "binding": "MEDIA", "bucket_name": "my-shelf-media" }],
	"triggers": { "crons": ["* * * * *"] },
}
```

`package.json` では Node.js 用の `start` を消し、`"deploy": "astro build && wrangler deploy"` のようなスクリプトと `"preview": "wrangler dev"` を置きます。実行するときは `pnpm run deploy` と書いてください。`pnpm deploy` だけだと pnpm に組み込みのワークスペース用コマンドが動き、このスクリプトは実行されません。

`wrangler.jsonc` の `vars` に `EMDASH_SITE_URL` を書くと、手元の `pnpm dev` でもその値が使われ、`localhost` でパスキーを登録できなくなります。手元では `.dev.vars` で上書きしてください（このファイルは git に入れません）。

```sh title=".dev.vars"
EMDASH_SITE_URL=http://localhost:4321
```

D1 と R2 の作り方やそのほかの設定は、[EmDash の Cloudflare デプロイガイド（外部サイト）](https://docs.emdashcms.com/deployment/cloudflare/) を参照してください。

### Cloudflare のサーバーを非公開にする

公開された本はサーバーへ届く人ならサインインせずに読め、下書きも限定公開の仕組みではありません（[本とデータの置き場所](/ja/docs/data/#本の置き場所と見られる人)）。公開済みの本を含めてサイト全体を決めた人にしか見せたくない場合は、Worker の前に [Cloudflare Access（外部サイト）](https://developers.cloudflare.com/workers/configuration/cloudflare-access/) を置きます。最初は `"workers_dev": false` と `"preview_urls": false` でデプロイし、ホスト名に Access のポリシーを作ってから `workers_dev` を有効にします（独自ドメインの場合も同じ順番です）。R2 の公開アクセスは無効のままにします。

### Cloudflare でのバックアップ

アカウント、EmDash のコレクション（本とページ）、読んだ位置は D1 に、管理画面からアップロードしたファイルは R2 にあります。D1 はリポジトリの外の非公開の場所に書き出し（アカウントの情報や本文が入るため）、R2 のバケットは別にコピーします。

```sh
pnpm wrangler d1 export my-shelf --remote --output=/path/to/private-backups/shelf.sql
```

Node.js から切り替えても、`data.db` と `uploads/` の中身は D1 と R2 に移りません。

## 人を招待する

公開された本はアカウントがなくても読めます。別の端末と読んだ位置を合わせたい人や、本を追加して編集する人にはアカウントを発行します。管理画面の言語は shelf の言語切り替えかブラウザの設定に従います。

招待する前に `/_emdash/admin` の「ページ」（Pages）から `about` と `privacy`（英語、日本語、フランス語を収録）を書き換え、運営者と連絡先、公開範囲と権限の扱い、バックアップ方針、終了時の扱いを明記してください。

権限は相手に任せる範囲で選びます。たとえば別の端末で続きから読むだけなら「閲覧者」（Subscriber）、自分の本を追加して公開するなら「投稿者」（Author）を選びます（権限ごとの一覧は [本とデータの置き場所](/ja/docs/data/#本の置き場所と見られる人)）。

1. `/_emdash/admin` を開き、「ユーザー」（Users）→「ユーザーを招待」（Invite User）を押します。
2. 招待する人のメールアドレスを入力し、「権限」（Role）を選びます。
3. 「招待を送信」（Send Invite）を押します。メール送信を設定していない場合は、1 回限り有効な招待リンク（有効期限 7 日間）が表示されるのでコピーして渡します。

招待された人はリンクを開いてパスキーを登録し、`/` でサインインします。公開された本はサーバーへ届く人ならだれでも読めること、EmDash の権限はサイト全体に効くこと、下書きのプレビュー URL は広く共有しないことを事前に伝えてください（[本とデータの置き場所](/ja/docs/data/)）。
