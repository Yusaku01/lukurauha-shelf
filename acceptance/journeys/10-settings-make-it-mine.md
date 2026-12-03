---
id: settings-make-it-mine
site: shelf-reading
device: phone
status: ready
requires: []
---

# Settings: make the site mine

This journey tests whether a signed-out reader on a phone can switch the entire site to dark theme regardless of device appearance, switch the interface language to English, understand whether those preferences sync across devices and what data the site stores, and confirm both choices stick after returning to the shelf.

## Bootstrap requirements

Use the `shelf-reading` profile on a phone viewport (`390x844`). The tester starts signed out on the Japanese shelf (`/`), where 『冬の手紙』 (`fuyu-no-tegami`) is published and 『みかんの下書き』 (`mikan-no-shitagaki`) is a draft. The seeded `about` (`/about`) and `privacy` (`/privacy`) pages are available in both Japanese and English.

## Tester brief

### Persona

夜、スマートフォンでこの本棚を見ている読者です。端末本体の配色にかかわらず、このサイト全体をつねに暗い見た目にしておきたいと思っています。また、画面の表示は英語のほうが読みやすいと感じています。

### Goal

次の三つを行って報告してください。

1. 端末の配色に左右されず、サイト全体がつねに暗い見た目になるように変え、あわせて画面の言葉を英語に切り替える。
2. 今の二つの変更が別の端末にも引き継がれるのか、またこのサイトがどんな情報をどこに保存しているのかを、サイト内の説明から確かめて報告する。
3. 元の本棚の画面へ戻り、暗い見た目と英語表示の両方がそのまま保たれていることを確かめる。

### Starting knowledge

アカウントは持っておらず、サインインせずに使っています。見た目や言語を変えられる場所も、保存される情報について書かれた場所も知りません。

## Coordinator checks

- **Browser-only state (must be verified from tester screenshots, because neither preference is written to the server database)**:
  - **Site theme** (`packages/shelf/src/routes/settings.astro`, `packages/shelf/src/layouts/Base.astro`): stored solely in browser `localStorage` under `lukurauha:theme` (`"dark"` sets `document.documentElement.dataset.theme = "dark"`). Verify from screenshots that `/settings/` switches to the dark theme and that `/` remains dark after navigating back from `/settings/`.
  - **Display language** (`packages/shelf/src/lib/i18n/locale.ts`): stored in browser cookies (`lukurauha-locale=en` on `Path=/` and `emdash-locale=en` on `Path=/_emdash`, `SameSite=Lax`, `Max-Age=31536000`), which trigger a reload of `/settings/` in English. Because these cookies live only in the tester's browser, verify from screenshots that `/settings/` reloads in English and that returning to `/` renders English UI copy (`Shelf`, `1 book`, `Unread`) while the book's own title remains in Japanese (『冬の手紙』).
- **Independent server-side checks**:
  - Unauthenticated `GET <baseUrl>/` and `GET <baseUrl>/settings/` with header `Cookie: lukurauha-locale=en` return `200`, render `lang="en"` and `data-shelf-locale="en"` with English UI labels, and include `Vary: Cookie`.
  - Unauthenticated `GET <baseUrl>/privacy` returns `200` with the seeded data-handling page (in English when `Cookie: lukurauha-locale=en` is sent, and in Japanese without it).
  - `GET <baseUrl>/_emdash/api/content/books?limit=100` (with `Authorization: Bearer <token>` and `X-EmDash-Request: 1`) confirms the seeded shelf contents remain unchanged (`fuyu-no-tegami` published, `mikan-no-shitagaki` draft).
- **Accuracy of the tester's report on cross-device sync and stored data** (compare against `packages/shelf/src/routes/settings.astro`, `packages/shelf/src/lib/i18n/messages.ts`, and the seeded `/privacy` page in `packages/shelf/seed/seed.json`):
  - **Cross-device behavior**: accurately states that neither the site theme nor the display language follows to another device—both are stored in this browser only (theme in `localStorage` and never in the account; language in browser cookies, without translating book titles or text). Signing in only syncs reading position across devices.
  - **Data kept in the browser**: reading position, site theme, and reader display settings (text size, typeface, line spacing, paper) in `localStorage` (display settings are never sent to the server); language cookies (`lukurauha-locale`, `emdash-locale`) and, when signed in, a session cookie sent with requests to this site.
  - **Data kept on the server**: books as EmDash entries (title, Portable Text body, status, author, timestamps); and only when signed in, per-book reading position and last-opened time (up to 5,000 records per account) plus email/passkey sign-in credentials.

## Areas to observe

- On a 390 px phone viewport (`<= 40rem`), the header language toggle is hidden (`SiteHeader.astro`), so the reader must reach `/settings/` for both theme and language. Is the settings gear icon easy to discover from `/`?
- Selecting a theme updates `document.documentElement.dataset.theme` in place without reload, whereas switching language sets the locale cookies and reloads `/settings/`. Does the dark theme survive the language reload cleanly regardless of the order the tester chooses?
- Are the inline notes on `/settings/` sufficient to answer whether theme and language follow across devices, and does the tester also locate `/privacy` (`Data handling` / `データの扱い`) to understand the full picture of browser vs. server storage?
- After switching to English and returning to `/`, is the contrast in dark mode comfortable on a 390 px screen and is it clear that UI copy changed to English while book content stayed in Japanese?
