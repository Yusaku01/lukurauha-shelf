---
title: AI での開発
description: node_modules に同梱されたドキュメントと llms.txt を、AI コーディングツールから参照する方法。
---

`@lukurauha/shelf` パッケージには、このサイトの Markdown ドキュメントが同梱されています。AI コーディングツールが手元のファイルを直接読めるため、インストールしている版に合った設定や仕様を参照できます。

## `node_modules` のドキュメントを参照する

`@lukurauha/shelf` を入れると、`node_modules/@lukurauha/shelf/docs/` に英語版の Markdown ファイルが展開されます。入口は `node_modules/@lukurauha/shelf/docs/README.md` で、各ページの一覧が載っています。

`pnpm create lukurauha-shelf` で作ったプロジェクトには、このパスを案内する `AGENTS.md` が最初から入っています。既存の Astro プロジェクトに `@lukurauha/shelf` を追加した場合は、`AGENTS.md` などに次の一行を足しておくと AI ツールから見つけやすくなります。

```md title="AGENTS.md"
- `@lukurauha/shelf` docs: `node_modules/@lukurauha/shelf/docs/README.md`
```

## オンラインの `llms.txt`

ネットワーク経由で最新版のドキュメントを読むツール向けに、テキスト形式のファイルを用意しています。

| URL                                           | 内容                                          |
| --------------------------------------------- | --------------------------------------------- |
| `https://shelf.lukurauha.me/llms.txt`         | 英語版ドキュメントの一覧                      |
| `https://shelf.lukurauha.me/llms-full.txt`    | 英語版ドキュメントの全文（Markdown 結合版）   |
| `https://shelf.lukurauha.me/ja/llms.txt`      | 日本語版ドキュメントの一覧                    |
| `https://shelf.lukurauha.me/ja/llms-full.txt` | 日本語版ドキュメントの全文（Markdown 結合版） |
