---
title: 公開と運用
description: Cloudflare Workers や Node.js で非公開に公開し、最初の管理者アカウントの作成、バックアップ、人の招待をする手順。
---

lukurauha shelf を HTTPS の公開 URL に置くと、別の端末から同じ本棚を開いたり、家族や友人を招待したりできます。

:::caution
パスキーは `EMDASH_SITE_URL` のホスト名に結びつきます。最初の管理者アカウントを作る前に公開する HTTPS の URL を決めてください。あとからドメインを変えると、登録済みのパスキーではサインインできなくなります。
:::

## サーバー全体を非公開にする（推奨）

EmDash のアカウントは招待制ですが、サーバーの前に認証の関所を置くと、許可していない人が `/` や `/_emdash/admin` に届くことも防げます。

### Cloudflare Workers の場合

EmDash のパスキー認証より外側の関所として、Worker の前に [Cloudflare Access（外部サイト）](https://developers.cloudflare.com/workers/configuration/cloudflare-access/) を置きます。

1. `wrangler.jsonc` に `"workers_dev": false` と `"preview_urls": false` を書いた状態で最初にデプロイします。R2 の公開アクセスも無効のままにします。
2. Worker のホスト名（または独自ドメイン）に対して Cloudflare Access のアプリケーションとポリシーを作り、自分と招待する人のメールアドレスだけを許可します。
3. `workers_dev` を有効にするか独自ドメインを割り当てて、もう一度デプロイします。
4. サインインしていない状態で URL を開き、`cloudflareaccess.com` へ `302` リダイレクトされることを確かめます。

Cloudflare Access を外側に置くときは、次の 3 点に気をつけてください。

- 利用者は Cloudflare Access と EmDash のパスキーの 2 回サインインします。
- 人を招待するときは、その人のメールアドレスを Cloudflare Access のポリシーにも追加します。追加しないと招待リンクを開けません。
- 読んでいるあいだに Cloudflare Access のセッションが切れると、ページを再読み込みして Access を通し直すまで読んだ位置の保存に失敗することがあります。

EmDash には `access()` 認証プロバイダーもありますが、lukurauha shelf では推奨しません。`/_emdash` 配下しか検証せず、新しいアカウントの既定権限が「投稿者」（Author）になるためです。

### Node.js の場合

Cloudflare Access や Tailscale、あるいは Nginx や Caddy の認証など、認証付きのリバースプロキシを Node.js サーバーの前に置きます。リバースプロキシの基本設定は [EmDash の Node.js デプロイガイド（外部サイト）](https://docs.emdashcms.com/deployment/nodejs/) を参照してください。

## ホスティング先を選ぶ

D1、R2、Cloudflare Access をまとめて管理したい場合は **Cloudflare Workers** を、VPS やコンテナを持っていて SQLite（`data.db`）とローカルディスク（`uploads/`）の単一プロセスで動かしたい場合は **Node.js** を選びます。

## Cloudflare Workers にデプロイする

`@lukurauha/shelf/plugin` はネイティブプラグインのため `sandboxRunner` の設定はいりません。`@astrojs/cloudflare` を使っているときは、`lukurauhaShelf()` が `vite.ssr.noExternal` を自動で設定します。

`astro.config.mjs` でアダプター、データベース、ストレージを Cloudflare 用に切り替え、不要になった `sqlite` と `local` の import を消します。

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

Worker の入口となる `src/worker.ts` を作ります。EmDash の Worker をそのまま書き出すだけで、定期実行（cron）の保守処理も含まれます。

```ts title="src/worker.ts"
export { default } from "@emdash-cms/cloudflare/worker";
```

次に `wrangler.jsonc` を作ります。shelf に必要なのは `DB`、`MEDIA`、cron の 3 つです。`worker_loaders`（`LOADER`）はサンドボックスのプラグイン専用のため入れません。EmDash のテンプレートにある Durable Object の `EMDASH_ROOMS` は省略でき、省略した場合は管理画面が 1 人編集モードで動きます。Astro のセッション用 KV（`SESSION`）は `@astrojs/cloudflare` が自動でバインディングを追加し、`wrangler deploy` が用意します（既存の KV を `SESSION` として指定することもできます）。

```jsonc title="wrangler.jsonc"
{
	"name": "my-shelf",
	"main": "./src/worker.ts",
	"compatibility_date": "2026-02-24",
	"compatibility_flags": ["nodejs_compat"],
	"workers_dev": false,
	"preview_urls": false,
	"vars": {
		"EMDASH_SITE_URL": "https://example.com",
	},
	"d1_databases": [{ "binding": "DB", "database_name": "my-shelf" }],
	"r2_buckets": [{ "binding": "MEDIA", "bucket_name": "my-shelf-media" }],
	"triggers": { "crons": ["* * * * *"] },
}
```

`https://example.com` は自分の公開 HTTPS URL に置き換えます。Cloudflare Workers では `EMDASH_SITE_URL` を省いてもリクエストのホスト名を使いますが、`vars.EMDASH_SITE_URL` で明示しておくことを推奨します。

`package.json` で Node.js 用の `start` を消し、`"deploy": "astro build && wrangler deploy"` と `"preview": "wrangler dev"` を置きます。デプロイするときは `pnpm run deploy` を実行してください。`pnpm deploy` だけだと pnpm 組み込みのワークスペース用コマンドが動き、このスクリプトは実行されません。

`wrangler.jsonc` の `vars` に `EMDASH_SITE_URL` を書くと、手元の `pnpm dev` でもその値が使われて `localhost` でパスキーを登録できなくなります。手元では `.dev.vars` で上書きし、このファイルは git に入れないでください。

```sh title=".dev.vars"
EMDASH_SITE_URL=http://localhost:4321
```

D1 と R2 の作り方やそのほかの設定は、[EmDash の Cloudflare デプロイガイド（外部サイト）](https://docs.emdashcms.com/deployment/cloudflare/) を参照してください。Cloudflare Access で保護する場合は、Access のポリシーを作ってから `"workers_dev": true` にするか独自ドメインを付けます。

## Node.js でデプロイする

Node.js 24 以上と pnpm が入ったサーバーに、作成したプロジェクト（[手元で動かす](/ja/docs/getting-started/)）を置いた状態から進めます。

1. 依存関係を入れて本番ビルドを作ります。

   ```sh
   pnpm install
   pnpm build
   ```

2. `EMDASH_SITE_URL` に公開する HTTPS の URL を設定し（または `astro.config.mjs` に `siteUrl` を指定し）、サーバーを起動します。Node.js の本番初期設定では `EMDASH_SITE_URL` が必須です。設定しないと `SITE_URL_REQUIRED`（HTTP 500）で失敗します。

   ```sh
   export EMDASH_SITE_URL="https://example.com"
   pnpm start
   ```

TLS を終端するリバースプロキシや常駐プロセスの設定は、[EmDash の Node.js デプロイガイド（外部サイト）](https://docs.emdashcms.com/deployment/nodejs/) を参照してください。

## 最初の管理者アカウントを作る

公開 URL が動き、必要に応じてアクセス制限をかけたら、最初の管理者アカウントを作ります。

1. 公開する HTTPS URL で `/_emdash/admin` を開きます。新しいデータベースでは `/_emdash/admin/setup` へ移動します。
2. ステップ 1 の「サイト」（Site）でサイトタイトルを確認し、英語と日本語の `/about` と `/privacy` を作るため「サンプルコンテンツ」（Sample content）を選んだまま進みます。
3. ステップ 2 の「アカウント」（Account）で名前とメールアドレスを入れます。
4. ステップ 3 の「ログイン」（Sign In）で、このドメインに結びつくパスキーを登録します。

![EmDash の初期セットアップ画面のステップ 1。サイトタイトル、キャッチフレーズ、サンプルコンテンツが選択された状態](../../../../assets/screenshots/ja/setup-wizard.png)

## 動作を確かめる

1. 公開 URL の `/` を開き、「サインインして本棚を開く」（`/_emdash/admin/login?redirect=/`）を押してパスキーでサインインします。
2. ファイルか貼り付けで本を 1 冊追加し、一ページ目が開くことと、ページをめくると読んだ位置が保存されることを確かめます。
3. 別のブラウザやスマートフォンで同じ URL を開き、同じアカウントでサインインしたときに本と読んだ位置が表示されれば完了です。

## バックアップ

- **Cloudflare Workers**：アカウント、保存した本、管理画面のページは D1 に、管理画面からアップロードしたファイルは R2 にあります。D1 はアカウントの情報や本文が入るためリポジトリの外の非公開の場所に書き出し、R2 のバケットは別にコピーしてください。

  ```sh
  pnpm wrangler d1 export my-shelf --remote --output=/path/to/private-backups/shelf.sql
  ```

  Node.js から切り替えても、`data.db` と `uploads/` の中身は D1 と R2 に移りません。

- **Node.js**：永続データは `data.db`（アカウント、保存した本、管理画面のページ）と `uploads/`（管理画面からアップロードしたファイル）の 2 か所にあります。バックアップや移行では両方をそろえて保存してください。

## 人を招待する

アカウントは招待制です。ほかの人を招待する前に、次の 2 つを済ませます。

- `/_emdash/admin` の「コンテンツ」にある「Pages」から `about` と `privacy`（英語と日本語の両方を収録）を書き換え、運営者と連絡先、サーバーを運営する人が保存された本を技術的に読めること、バックアップ方針、終了時の扱いを明記します（日本語の管理画面でもコレクション名は英語の「Pages」と表示されます）。
- Cloudflare Access でサーバーを保護している場合は、招待する人のメールアドレスを先に Access のポリシーへ追加します。追加しないと招待リンクを開けません。

準備ができたら招待リンクを発行します。

1. `/_emdash/admin` を開き、「ユーザー」（Users）→「ユーザーを招待」（Invite User）を押します。
2. 招待する人のメールアドレスを入力し、「権限」（Role）を既定の「投稿者」（Author）から「閲覧者」（Subscriber）に変えます。
3. 「招待を送信」（Send Invite）を押します。メール送信を設定していない場合は、1 回限り有効な招待リンク（有効期限 7 日間）が表示されるのでコピーして渡します。

![EmDash の「ユーザーを招待」ダイアログ。メールアドレスを入力し、権限を「閲覧者」に選んだ状態](../../../../assets/screenshots/ja/admin-invite-user.png)

招待された人はリンクを開いてパスキーを登録し、`/` から自分の本棚を使えます。次回からは `/` の「サインインして本棚を開く」（`/_emdash/admin/login?redirect=/`）からパスキーでサインインします。本を追加する前に、サーバーを運営する人がデータベースから本を読める立場にあることを伝えてください（[本とデータの置き場所](/ja/docs/data/)）。
