---
id: docs-who-can-publish
site: docs
device: desktop
status: ready
requires: []
---

# Docs: who can publish drafts and where

This journey tests whether a site operator reading the Japanese documentation site can accurately determine which account role lets a colleague publish only their own drafts and where publishing is performed.

## Bootstrap requirements

Use the `docs` profile on a desktop viewport (`1280x800`). The tester starts on the Japanese documentation landing page (`/ja/`).

## Tester brief

### Persona

これからチーム向けに lukurauha shelf を立ち上げようとしているサイト運営者です。同僚のひとりにも本を載せてもらいたいと考えていますが、ほかの人の本まで勝手に公開・削除できてしまう権限は渡したくありません。

### Goal

このドキュメントを調べて、次の二点をはっきりさせて報告してください。

1. 同僚が「自分で書いた下書きだけ」を公開できるようにするには、どの権限を割り当てればよいか。また、サイト内のすべての下書きを公開できる権限との違いは何か。
2. 下書きを公開する操作は、サイトのどの画面から行えるか。

根拠にしたページの題名と URL も合わせて報告してください。

### Starting knowledge

権限の名前やドキュメントの構成はまだ知りません。

## Coordinator checks

Compare the tester's report against `sites/docs/src/content/docs/ja/docs/index.md` and `sites/docs/src/content/docs/ja/docs/data.md`:

- **Role for own drafts**: identifies **投稿者（Author）** (level 30) as the role that lets a writer publish only their own drafts (and distinguishes it from **寄稿者（Contributor）** / level 20, who cannot publish).
- **Role for any draft**: identifies **編集者（Editor）** (level 40) or higher (**管理者（Admin）** / level 50) as able to publish any draft on the site.
- **Where publishing is done**: identifies publishing from the reader screen (「公開する」 on a draft), from 「あなたの下書き」 on the shelf `/` (「…」→「本棚に公開する」), and/or from the EmDash admin editor.
- **Citations**: cites the relevant documentation page title(s) and URL(s) (such as `/ja/docs/` 「はじめに」 and `/ja/docs/data/` 「本とデータの置き場所」).

## Areas to observe

- From `/ja/`, how quickly can a site operator find the pages covering roles and publishing?
- Is the distinction between Contributor, Author, and Editor immediately clear on first reading?
- Do 「はじめに」 and 「本とデータの置き場所」 cross-link smoothly so the reader finds both the role matrix and the exact publishing surfaces without backtracking?
