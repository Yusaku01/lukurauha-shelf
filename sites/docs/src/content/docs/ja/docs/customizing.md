---
title: 設定と部品
description: "@lukurauha/shelf のオプション、既存コレクションの利用、部品の差し替え、初期シードの変え方。"
---

`@lukurauha/shelf` はリポジトリをフォークせずに、`astro.config.mjs` のオプションで設定や部品を変えられます。

## オプション

`lukurauhaShelf()` に指定できるオプションは次のとおりです。

| オプション        | 既定値                                                                                       | 用途                                                                                                                                                                |
| ----------------- | -------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `collection`      | `"books"`                                                                                    | 本棚に並べる EmDash のコレクション名                                                                                                                                |
| `fields`          | `{ title: "title", content: "content" }`                                                     | `collection` の中で題名（`string`）と本文（`portableText`）を持つフィールド名。任意で `author`（`string`）、`cover`（`image`）、`notes`（`repeater`）も指定できます |
| `title`           | `"lukurauha shelf"`                                                                          | ブラウザのタブ、フッター、EmDash のページに出るサイト名                                                                                                             |
| `description`     | 言語ごとの既定文                                                                             | 既定の `<meta name="description">`                                                                                                                                  |
| `defaultLocale`   | `"en"`                                                                                       | 表示言語の Cookie がないときの既定の言語（`"en"`、`"ja"`、`"fr"` のいずれか）                                                                                       |
| `basePath`        | `"/"`                                                                                        | 本棚のルートを置くパス（例：`"/shelf"`）                                                                                                                            |
| `components`      | `{}`                                                                                         | `Header`、`Footer`、`Logo`、`Head` の差し替えコンポーネント                                                                                                         |
| `fonts`           | `true`                                                                                       | Astro のフォント API で Google Fonts（Literata、Noto Sans JP、Noto Serif JP）を登録するか                                                                           |
| `cmsPages`        | `"/"` では `true`、サブパスでは `false`                                                      | EmDash の `/[slug]` ルートを注入するか                                                                                                                              |
| `disable404Route` | `"/"` では `false`、サブパスでは `true`                                                      | `/404` ルートを注入しない場合に `true`                                                                                                                              |
| `links`           | `cmsPages` が `true` なら `{ about: "/about", privacy: "/privacy" }`、そうでなければ `false` | フッターと設定画面のリンク先（項目を `false` にすると非表示）                                                                                                       |

## 既存のコレクションを本棚として読む

`collection` と `fields` に `posts` など既存の EmDash コレクションを指定すると、そのエントリーを本棚から読めます。

```js title="astro.config.mjs"
lukurauhaShelf({
	basePath: "/shelf",
	collection: "posts",
	fields: {
		title: "title",
		content: "body",
	},
});
```

EmDash 側でそのコレクションの URL パターンを `/read/{slug}`（`basePath` を指定した場合は `<basePath>/read/{slug}`、例：`/shelf/read/{slug}`）にしておくと、管理画面のプレビューボタンから読む画面が開きます。

## 用語解説のフィールド

EmDash の管理画面で `books` に `notes` があるか確認します。スターターにこのフィールドが含まれていても、パッケージの更新だけでは既存の本棚に追加されません。

フィールドがない場合は、スキーマを変更できるアカウントで、任意の `repeater` フィールド `notes` を追加します。表示名を「Term explanations」にして、各行に次の 3 項目を必須で設定します。

| フィールド名 | 型       | 表示名      |
| ------------ | -------- | ----------- |
| `id`         | `string` | ID          |
| `term`       | `string` | Term        |
| `body`       | `text`   | Explanation |

別のコレクションやフィールド名を使う場合は、`fields.notes` にフィールド名を指定します。[用語に解説を付ける](/ja/docs/#用語に解説を付ける) の例で表示を確認します。

## 本棚の見出しと説明を変える

本棚のトップページにある見出し、説明文、冊数の表示は、EmDash の管理画面から変えたり隠したりできます。「管理者」（Admin）のアカウントで `/_emdash/admin` を開き、「プラグイン」（Plugins）→ `lukurauha-shelf` →「設定」（Settings）（`/_emdash/admin/plugins-manager/lukurauha-shelf/settings`）へ進みます。

- 「Show the shelf heading」（既定でオン）：オフにすると、公開済みの本の上にある見出し、冊数、説明文をまとめて隠します。本そのものはそのまま並びます。
- 「Show the book count」（既定でオン）：オフにすると、本棚の見出しと「あなたの下書き」の横にある件数を隠します。
- 「Shelf heading」（English、日本語、Français）：既定の見出し（「Shelf」、「本棚」、「Étagère」）を置き換えます。
- 「Shelf introduction」（English、日本語、Français）：サインインしていない読者に見出しの下で表示する一文（日本語の既定は「ここに並ぶ本は、だれでもサインインせずに1ページずつめくって読めます。」）を置き換えます。
- 「Book count」（English、日本語、Français）：本棚と「あなたの下書き」の横に表示する件数の書式です。`{count}` が数字に置き換わります。単数と複数の出し分けはなく、1 件のときも同じ書式を使います。

空のままにした項目は、その言語の既定の文言を使います。各言語は自分の欄だけを参照し、英語の欄をほかの言語へ引き継ぐことはありません。設定は EmDash のプラグインのオプションに保存され（コレクションには入りません）、本棚のトップページを表示するときに読み込まれます。

たとえば `posts` コレクションをブログとして使う場合、「Shelf heading (English)」に `Blog`、「Book count (English)」に `{count} posts` と入れ、「Shelf introduction (English)」に読者向けの説明を書きます。日本語の表示もそろえるときは、「Shelf heading (日本語)」に `ブログ`、「Book count (日本語)」に `{count}記事` のように指定します。

## 部品を差し替える

`components` に自分の `.astro` コンポーネントへのパスを渡します。`Header`、`Footer`、`Logo` は既定の部品と置き換わり、`Head` は `<head>` の末尾にタグを追加します。差し替える `Header` には `{ showAddAction?: boolean }` が渡されます。

```js title="astro.config.mjs"
lukurauhaShelf({
	title: "わたしの本棚",
	components: {
		Header: "./src/components/MyHeader.astro",
		Footer: "./src/components/MyFooter.astro",
	},
});
```

## 初期シードのコレクションとページ

`seed/seed.json`（パッケージからは `@lukurauha/shelf/seed` としても参照できます）には `books` コレクション（URL パターン `/read/{slug}`）と、最初に作られる `/about`、`/privacy`（英語、日本語、フランス語を収録）の文面が入っています。新しく立てるサーバーの初期値を変えるときは初期設定の前に `seed/seed.json` を書き換え、`basePath` を設定する場合はコレクションの URL パターンも `<basePath>/read/{slug}` に合わせてください。稼働中のサーバーでは管理画面のコレクションや「ページ」（Pages）から編集します（[公開と運用](/ja/docs/self-hosting/)）。
