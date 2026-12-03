---
id: pick-up-where-i-left-off
site: shelf-writer
device: desktop
status: ready
requires: []
---

# Pick up where I left off

This journey tests whether a signed-in reader on desktop can read partway through a long book, close the tab, return to the shelf in a new tab, and resume seamlessly from the same place.

## Bootstrap requirements

Use the `shelf-writer` profile on a desktop viewport (`1280x800`). The tester starts signed in as an Admin via the start URL's local `dev-bypass` on the Japanese shelf (`/`), where 『冬の手紙』 (`fuyu-no-tegami`) is published and 『みかんの下書き』 (`mikan-no-shitagaki`) is a draft.

## Tester brief

### Persona

パソコンで長めの文章を読むのが好きな利用者です。まとまった時間を取って本を読み進め、途中でいったん切り上げて、あとからまた続きを開こうとしています。

### Goal

『冬の手紙』を開き、第三章に入ってしばらく進んだところまで読んでください。そこで読むのを中断し、中断したページの見え方を控えたうえで、いま開いているブラウザのタブを閉じてください。

そのあと、新しいタブで最初に案内されたURLをもう一度開き、本棚から先ほど読んでいた続きへ戻って、さらに1ページ先へ読み進めてください。中断前と同じあたりから再開できたかどうかも報告してください。

### Starting knowledge

サインインした状態で本棚を開きます。読んだ場所を自分でしおりに書き留めたり、保存ボタンを押したりする必要はないと思っています。

## Coordinator checks

- Before stopping the site, inspect SQLite (`<tempDataDir>/shelf.db`) because per-reader progress is stored privately by the `lukurauha-shelf` plugin and is not exposed on public APIs:

  ```sql
  select data from _plugin_storage where plugin_id = 'lukurauha-shelf' and collection = 'progress';
  ```

  Confirm a row exists whose `entryId` matches `fuyu-no-tegami`'s `id` from `run.json`, with `progress.ratio > 0` (consistent with reading into chapter three) and a valid `openedAt` timestamp.

- Compare the tester's screenshot taken just before closing the tab with the screenshot taken right after returning to 『冬の手紙』 from the shelf: both show the same passage and page/spread area, and the final screenshot advances one page/spread further.
- `GET <baseUrl>/_emdash/api/content/books?limit=100` confirms the seeded books remain unchanged (`fuyu-no-tegami` published, `mikan-no-shitagaki` draft).

## Areas to observe

- When returning to the shelf in a new tab, does the shelf clearly signal which book to resume and where the reader left off?
- On a wide desktop viewport (`1280x800`, two-page spread), does restoring saved progress land accurately on the expected spread?
- Did progress save automatically without surprising the reader or requiring an explicit save step?
