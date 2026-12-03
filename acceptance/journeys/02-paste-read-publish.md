---
id: paste-read-publish
site: shelf-empty
device: phone
status: ready
requires: []
---

# Paste, read, and publish a short essay

This journey tests the end-to-end writer flow on an empty shelf: importing pasted Markdown straight to page one as a private draft, reviewing the second page, and publishing it to readers.

## Bootstrap requirements

Use the `shelf-empty` profile on a phone viewport (`390x844`). The shelf starts with no books, and the tester begins signed in as an Admin via the start URL's local `dev-bypass` in Japanese.

## Tester brief

### Persona

短いエッセイを書き上げたばかりの書き手です。スマートフォンから自分の本棚を初めて使い、ほかの人に見せる前に本としてどんな見え方になるか自分で確かめてから公開したいと思っています。

### Goal

下にある原稿をこの本棚へ取りこみ、まずはほかの人には見えない状態で本として開いてみてください。二ページ目までめくって見え方を確かめたあと、問題なさそうなので読者に向けて公開してください。公開できたと分かる画面の状態も報告してください。

### Starting knowledge

サインイン済みの状態で始まります。原稿は Markdown 形式で手元にあります。取りこみの手順や、非公開と公開の切り替え方は教わっていません。

### Supplied material

```markdown
# 商店街の時計屋

駅の北口から歩いて五分ほどの商店街の角に、緑色のひさしを出した小さな時計屋があります。ショーウィンドウの中には、壁掛けの振り子時計や古い目覚まし時計が整然と並んでいて、店の前を通るたび、ガラス越しに少しずつ違う時刻を指しているのがおもしろくて足を止めてしまいます。

先週の土曜日、止まったまま引き出しの奥に眠っていた腕時計を久しぶりに持ち込みました。引き戸を開けると、チリンと乾いた鈴の音が鳴り、奥の作業台から眼鏡をかけた店主が顔を上げました。店内は油と古い木の匂いがほのかにしていて、壁じゅうの時計がそれぞれ別の速さで小さな音を刻んでいます。

時計を差し出すと、店主はルーペを目に当てて裏蓋をそっと開け、「電池が切れているだけですね、中の歯車はきれいですよ」と静かに言いました。修理にかかるのは十分ほどだと言うので、店先の丸椅子に腰掛けて待たせてもらうことにしました。

待っているあいだ、壁に掛かった大きな柱時計を眺めていました。文字盤の数字は少し丸みを帯びていて、長い針が一分ぶん動くたびに、かすかな震えが伝わってきます。スマートフォンの画面で確かめる時刻は正確で迷いがありませんが、こうして針の進む距離を目で追っていると、時間というものが少しだけ手触りのあるものに感じられます。

作業台の向こうでは、ピンセットの先で小さな電池が交換され、やわらかい布で風防の曇りが丁寧に拭われていました。急ぐ様子はいっさいなく、それでいて無駄な動きがひとつもありません。長年同じ手仕事を続けてきた人の指先には、見ているこちらの呼吸まで落ち着かせる力があります。

やがて「できましたよ」と手渡された腕時計を耳に近づけると、とぎれていた細い秒針の音が再び規則正しく鳴り始めていました。時刻を合わせてもらった文字盤は、引き出しから出したときよりずっとはっきり見えます。

礼を言って外へ出ると、商店街には夕方の光が斜めに差し込み、八百屋の店先から威勢のいい声が聞こえてきました。ほんの十分ほど店の中にいただけなのに、外の空気が少し新しく感じられたのは、止まっていた時間が自分の手首の上でまた動き出したからかもしれません。

家へ帰って机の上に腕時計を置くと、静かな部屋の中でかすかな刻み音が聞こえました。急ぎの予定を知らせるためではなく、ただ今日という一日が穏やかに進んでいることを確かめるために、明日の朝もこの時計を腕に着けて出かけようと思います。
```

## Coordinator checks

- `GET <baseUrl>/_emdash/api/content/books?limit=100` (with `Authorization: Bearer <token>` and `X-EmDash-Request: 1`) returns exactly one book with `data.title === "商店街の時計屋"`, `status: "published"`, and a non-empty `slug`.
- Unauthenticated `GET <baseUrl>/read/<slug>/` returns `200`, and the response body contains the supplied sentence `駅の北口から歩いて五分ほどの商店街の角に、緑色のひさしを出した小さな時計屋があります。`.
- Tester screenshots confirm that importing opened immediately to page one of a draft, that page two was inspected before publishing, and that the post-publish screen clearly shows the published state.

## Areas to observe

- Does importing pasted text follow "page one first" and open straight into page one without an intermediate confirmation screen?
- Can the tester clearly distinguish the private draft state from a publicly readable book?
- Is the publish action easy to discover on a 390 px screen without competing primary actions?
- After publishing, does the interface give clear confidence that readers can now open the book without signing in?
