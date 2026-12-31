import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";

import { expect, type Page, test } from "@playwright/test";

const LONG_BOOK = [
	"# Test Book",
	"",
	...Array.from(
		{ length: 45 },
		(_, i) =>
			`Paragraph ${i + 1}. On a quiet evening, a long piece of writing reads comfortably one page at a time without endless scrolling.`,
	),
].join("\n\n");

async function signIn(page: Page) {
	await page.goto("/_emdash/api/setup/dev-bypass?redirect=/");
	await page.waitForURL((u) => u.pathname === "/");
}

async function pasteBook(page: Page, text: string) {
	await page.getByRole("button", { name: "Paste text to read" }).first().click();
	await page.locator("dialog[open] [data-receive-text]").fill(text);
	await page.locator("dialog[open] [data-receive-paste]").click();
	await page.waitForURL((u) => u.pathname.startsWith("/read/") && u.searchParams.has("_preview"));
}

async function entryIdBySlug(page: Page, slug: string) {
	const res = await page.request.get(`/_emdash/api/content/books?limit=100`, {
		headers: { "X-EmDash-Request": "1" },
	});
	const json = (await res.json()) as { data: { items: Array<{ id: string; slug: string }> } };
	const item = json.data.items.find((i) => i.slug === slug);
	if (!item) throw new Error(`no entry with slug ${slug}`);
	return item.id;
}

async function previewUrl(page: Page, id: string) {
	const res = await page.request.post(`/_emdash/api/content/books/${id}/preview-url`, {
		headers: { "X-EmDash-Request": "1" },
	});
	const json = (await res.json()) as { data: { url: string } };
	return json.data.url;
}

test.describe.configure({ mode: "serial", retries: 0 });

test("an empty public shelf invites guests to sign in", async ({ page }) => {
	await page.goto("/");
	await expect(page.locator("html")).toHaveAttribute("lang", "en");
	await expect(page.getByRole("heading", { name: "Turn long texts into page one." })).toBeVisible();
	await expect(page.getByText("No books on this shelf yet.")).toBeVisible();
	await expect(page.getByRole("link", { name: "Sign in to add books" })).toBeVisible();
	const sampleLink = page.locator("a[data-sample-link]");
	await expect(sampleLink).toHaveAttribute("href", "/sample/");
	await expect(sampleLink).toContainText("雪渡り");
	await expect(sampleLink).toContainText("宮沢賢治");
	await expect(page.locator("[data-open-add]")).toHaveCount(0);
	await expect(page.locator("[data-receive]")).toHaveCount(0);
});

for (const { locale, width, headingLines } of [
	{ locale: "en", width: 390, headingLines: 2 },
	{ locale: "en", width: 375, headingLines: 2 },
	{ locale: "ja", width: 390, headingLines: 2 },
	{ locale: "ja", width: 375, headingLines: 2 },
	{ locale: "ja", width: 320, headingLines: 3 },
]) {
	test(`the empty shelf heading and lede fit a ${width}px screen in ${locale}`, async ({
		page,
		baseURL,
	}) => {
		await page.context().addCookies([{ name: "lukurauha-locale", value: locale, url: baseURL! }]);
		await page.setViewportSize({ width, height: 800 });
		await page.goto("/");
		await expect(page.locator("html")).toHaveAttribute("lang", locale);

		const heading = page.locator(".intro h1");
		const lede = page.locator(".intro .lede");
		await expect(heading).toBeVisible();
		await expect(lede).toBeVisible();

		const layout = await page.evaluate(() => {
			const h1 = document.querySelector<HTMLElement>(".intro h1")!;
			const ledeEl = document.querySelector<HTMLElement>(".intro .lede")!;
			const lineHeight = parseFloat(getComputedStyle(h1).lineHeight);
			const fits = (el: HTMLElement) => {
				const rect = el.getBoundingClientRect();
				return rect.left >= 0 && rect.right <= document.documentElement.clientWidth + 0.5;
			};
			return {
				pageScrolls: document.documentElement.scrollWidth > document.documentElement.clientWidth,
				headingFits: fits(h1) && h1.scrollWidth <= h1.clientWidth,
				ledeFits: fits(ledeEl) && ledeEl.scrollWidth <= ledeEl.clientWidth,
				headingLines: Math.round(h1.getBoundingClientRect().height / lineHeight),
			};
		});

		expect(layout).toEqual({
			pageScrolls: false,
			headingFits: true,
			ledeFits: true,
			headingLines,
		});
	});
}

test("a visitor reads the bundled sample book in the full reader without writing to EmDash", async ({
	page,
}) => {
	const pluginRequests: string[] = [];
	page.on("request", (req) => {
		if (req.url().includes("/_emdash/api/plugins/lukurauha-shelf/")) {
			pluginRequests.push(req.url());
		}
	});

	await page.goto("/");
	await page.locator("a[data-sample-link]").click();
	await page.waitForURL((u) => u.pathname === "/sample/");
	await expect(page.locator('[data-reader][data-state="ready"]')).toBeVisible();
	await expect(page.locator("[data-reader-title]")).toContainText("Sample");
	await expect(page.locator("[data-reader-title]")).toContainText("雪渡り");
	await expect(page.locator(".reader-draft")).toHaveCount(0);
	await expect(page.locator(".reader-edit")).toHaveCount(0);
	await expect(page.locator(".reader-publish")).toHaveCount(0);
	await expect(page.locator("[data-reader-track] h1")).toHaveText("雪渡り");
	await expect(page.locator("[data-reader-track]")).toContainText("青空文庫「雪渡り」");

	const countText = await page.locator("[data-reader-count]").textContent();
	expect(countText).toMatch(/^1 \/ ([2-9]|\d{2,})$/);

	await page.keyboard.press("ArrowRight");
	await expect(page.locator("[data-reader-count]")).toContainText("2 /");

	await page.locator(".reader-tool").click();
	await page.locator('input[name="paper"][value="sepia"]').check({ force: true });
	await page.reload();
	await expect(page.locator('[data-reader][data-state="ready"]')).toBeVisible();
	await expect(page.locator("[data-reader-count]")).toContainText("2 /");
	await expect(page.locator("[data-reader]")).toHaveAttribute("data-paper", "sepia");
	expect(pluginRequests).toEqual([]);

	await page.locator(".reader-back").click();
	await page.waitForURL((u) => u.pathname === "/");
	await expect(page.getByText("No books on this shelf yet.")).toBeVisible();
	await expect(page.locator("a[data-sample-link]")).toContainText("Continue sample (");
});

test("reader navigation follows the text edges on phones, single pages and spreads", async ({
	page,
}) => {
	await page.goto("/sample/");
	await expect(page.locator('[data-reader][data-state="ready"]')).toBeVisible();
	await page.evaluate(async () => {
		await document.fonts.ready;
	});

	for (const width of [964, 1280, 390]) {
		await page.setViewportSize({ width, height: 960 });
		const edges = await page.evaluate(() => {
			const bounds = (selector: string) =>
				document.querySelector(selector)!.getBoundingClientRect();
			const text = bounds("[data-reader-viewport]");
			return {
				left: bounds(".reader-back span").left - text.left,
				right: text.right - bounds(".reader-tool .aa").right,
			};
		});
		expect(Math.abs(edges.left), `Back link at ${width}px`).toBeLessThanOrEqual(2);
		expect(Math.abs(edges.right), `Display settings at ${width}px`).toBeLessThanOrEqual(2);
	}
});

for (const reducedMotion of ["no-preference", "reduce"] as const) {
	test(`opening a page ${reducedMotion === "reduce" ? "skips" : "plays"} the view transition with reduced motion set to ${reducedMotion}`, async ({
		browser,
	}) => {
		const context = await browser.newContext({ reducedMotion });
		try {
			const page = await context.newPage();
			await page.addInitScript(() => {
				addEventListener("pagereveal", (e) => {
					document.documentElement.dataset.revealTransition = String(
						Boolean((e as Event & { viewTransition: unknown }).viewTransition),
					);
				});
			});
			await page.goto("/");
			await page.locator("a[data-sample-link]").click();
			await page.waitForURL((u) => u.pathname === "/sample/");
			await expect(page.locator("html")).toHaveAttribute(
				"data-reveal-transition",
				String(reducedMotion === "no-preference"),
			);
		} finally {
			await context.close();
		}
	});
}

test("Space activates a focused reader control instead of turning the page", async ({ page }) => {
	await page.goto("/sample/");
	await expect(page.locator('[data-reader][data-state="ready"]')).toBeVisible();
	await expect(page.locator("[data-reader-count]")).toContainText("1 /");

	await page.locator(".reader-tool").focus();
	await page.keyboard.press("Space");
	await expect(page.locator("#reader-settings")).toBeVisible();
	await expect(page.locator("[data-reader-count]")).toContainText("1 /");

	await page.locator('#reader-settings button[data-size="1"]').focus();
	await page.keyboard.press("ArrowRight");
	await page.keyboard.press("Space");
	await expect(page.locator("[data-size-value]")).not.toHaveText("100%");
	await expect(page.locator("[data-reader-count]")).toContainText("1 /");

	await page.keyboard.press("Escape");
	await expect(page.locator("#reader-settings")).toBeHidden();
	await page.keyboard.press("ArrowRight");
	await expect(page.locator("[data-reader-count]")).toContainText("2 /");
});

test("reading the finished sample again starts from page one", async ({ page }) => {
	await page.goto("/sample/");
	await expect(page.locator('[data-reader][data-state="ready"]')).toBeVisible();
	await page.keyboard.press("End");
	const count = page.locator("[data-reader-count]");
	const total = (await count.textContent())?.split(" / ")[1];
	await expect(count).toHaveText(`${total} / ${total}`);

	await page.locator(".reader-back").click();
	await page.waitForURL((u) => u.pathname === "/");
	const sampleLink = page.locator("a[data-sample-link]");
	await expect(sampleLink).toContainText("Read sample again");
	await sampleLink.hover();
	await page.waitForTimeout(500);
	await sampleLink.click();
	await page.waitForURL((u) => u.pathname === "/sample/");
	await expect(page.locator('[data-reader][data-state="ready"]')).toBeVisible();
	await expect(count).toHaveText(`1 / ${total}`);
	await expect(page).toHaveURL((u) => u.pathname === "/sample/" && u.search === "");

	await page.reload();
	await expect(page.locator('[data-reader][data-state="ready"]')).toBeVisible();
	await expect(count).toHaveText(`1 / ${total}`);

	await page.goto("/sample/?restart&ref=home");
	await expect(page.locator('[data-reader][data-state="ready"]')).toBeVisible();
	await expect(count).toHaveText(`1 / ${total}`);
	await expect(page).toHaveURL((u) => u.pathname === "/sample/" && u.search === "?ref=home");
});

test("a writer pastes a text, reads the draft at once, and publishes it to the shelf", async ({
	page,
	browser,
}) => {
	await signIn(page);
	await expect(page.locator("[data-receive]")).toBeVisible();
	await expect(page.getByRole("link", { name: "Write in the EmDash editor" })).toHaveAttribute(
		"href",
		"/_emdash/admin/content/books/new",
	);

	await pasteBook(page, LONG_BOOK);
	await expect(page.locator('[data-reader][data-state="ready"]')).toBeVisible();
	await expect(page.locator("[data-reader-title]")).toContainText("Draft");
	await expect(page.locator("[data-reader-track] h1")).toHaveText("Test Book");
	await expect(page.locator("[data-reader-track]")).toHaveAttribute("data-script", "alphabetic");
	await expect(page.locator(".reader-edit")).toHaveAttribute(
		"href",
		/^\/_emdash\/admin\/content\/books\/.+/,
	);

	const countText = await page.locator("[data-reader-count]").textContent();
	expect(countText).toMatch(/^1 \/ ([2-9]|\d{2,})$/);

	const progressPromise = page.waitForResponse(
		(res) =>
			res.url().includes("/_emdash/api/plugins/lukurauha-shelf/progress") &&
			res.request().method() === "POST",
	);
	await page.keyboard.press("ArrowRight");
	await expect(page.locator("[data-reader-count]")).toContainText("2 /");
	expect((await progressPromise).ok()).toBe(true);

	const slug = decodeURIComponent(new URL(page.url()).pathname.replace(/^\/read\/|\/$/g, ""));
	await page.locator(".reader-back").click();
	await page.waitForURL((u) => u.pathname === "/");
	await expect(page.getByRole("heading", { name: "Your drafts" })).toBeVisible();
	await expect(page.locator("[data-draft-id]")).toHaveCount(1);

	await page.locator("[data-draft-id]").click();
	await page.waitForURL((u) => u.pathname === `/read/${slug}` && u.searchParams.has("_preview"));
	await expect(page.locator('[data-reader][data-state="ready"]')).toBeVisible();

	await page.locator(".reader-publish").click();
	await page.waitForURL((u) => u.pathname === `/read/${slug}/` && !u.searchParams.has("_preview"));
	await expect(page.locator('[data-reader][data-state="ready"]')).toBeVisible();
	await expect(page.locator(".reader-draft")).toHaveCount(0);
	await expect(page.locator(".reader-publish")).toHaveCount(0);

	await page.goto(await previewUrl(page, await entryIdBySlug(page, slug)));
	await expect(page.locator('[data-reader][data-state="ready"]')).toBeVisible();
	await expect(page.locator(".reader-draft")).toHaveCount(0);

	await page.goto("/");
	await expect(page.locator(".shelf-count").first()).toContainText("1 book");
	await expect(page.locator(".continue-title")).toContainText("Test Book");
	await expect(page.locator("[data-draft-id]")).toHaveCount(0);

	await page.goto(`/read/${slug}/`);
	await expect(page.locator('[data-reader][data-state="ready"]')).toBeVisible();
	await page.keyboard.press("End");
	const resetSaved = page.waitForResponse(
		(response) =>
			response.url().endsWith("/lukurauha-shelf/progress") &&
			response.request().postDataJSON()?.progress?.ratio === 0,
	);
	await page.getByRole("button", { name: "Read again" }).click();
	expect((await resetSaved).ok()).toBe(true);

	const guest = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
	try {
		const guestPage = await guest.newPage();
		await guestPage.goto("/");
		await expect(guestPage.locator(".shelf-book-link")).toHaveCount(1);
		await expect(guestPage.locator("[data-open-add]")).toHaveCount(0);
		await guestPage.locator(".shelf-book-link").click();
		await guestPage.waitForURL(`**/read/${slug}/`);
		await expect(guestPage.locator('[data-reader][data-state="ready"]')).toBeVisible();
		await expect(guestPage.locator(".reader-edit")).toHaveCount(0);
		const restart = guestPage.getByRole("button", { name: "Read again" });
		await expect(restart).toBeHidden();
		await guestPage.keyboard.press("End");
		await expect(restart).toBeVisible();
		await guestPage.reload();
		await expect(guestPage.locator('[data-reader][data-state="ready"]')).toBeVisible();
		await restart.tap();
		await expect(guestPage.locator("[data-reader-count]")).toHaveText(/^1 \/ /);
		await guestPage.keyboard.press("ArrowRight");
		await expect(guestPage.locator("[data-reader-count]")).toContainText("2 /");
		await guestPage.reload();
		await expect(guestPage.locator('[data-reader][data-state="ready"]')).toBeVisible();
		await expect(guestPage.locator("[data-reader-count]")).toContainText("2 /");
	} finally {
		await guest.close();
	}
});

test("an unpublished draft is not readable without a preview link", async ({ page, browser }) => {
	await signIn(page);
	await page.locator("[data-open-add]").click();
	await pasteBook(page, "# 秘密の下書き\n\nまだ公開していません。");
	const slug = decodeURIComponent(new URL(page.url()).pathname.replace(/^\/read\/|\/$/g, ""));

	const guest = await browser.newContext();
	try {
		const guestPage = await guest.newPage();
		const res = await guestPage.goto(`/read/${slug}/`);
		expect(res?.status()).toBe(404);
		await expect(guestPage.getByRole("heading", { name: "Book not found" })).toBeVisible();
	} finally {
		await guest.close();
	}
});

test("switches between English, Japanese, and French while book text stays as written", async ({
	page,
}) => {
	await signIn(page);
	await page.goto("/settings/");
	await expect(page.locator("html")).toHaveAttribute("lang", "en");
	await expect(page.getByRole("heading", { name: "Site theme" })).toBeVisible();
	await expect(page.locator("[data-admin-link]")).toHaveAttribute(
		"href",
		"/_emdash/admin/content/books",
	);
	await expect(page.getByRole("heading", { name: "About and data handling" })).toBeVisible();

	await page.locator('label:has(input[name="locale"][value="ja"])').click();
	await page.waitForLoadState("networkidle");
	await expect(page.locator("html")).toHaveAttribute("lang", "ja");
	await expect(page.getByRole("heading", { name: "サイトのテーマ" })).toBeVisible();
	await expect(page.locator("[data-admin-link]")).toHaveText("EmDash で本を管理");

	await page.goto("/");
	await expect(page.locator("html")).toHaveAttribute("lang", "ja");
	await expect(page.locator(".continue-title")).toContainText("Test Book");
	await expect(page.locator(".shelf-count").first()).toContainText("1冊");

	await page.locator(".lang-btn").click();
	await page.locator("[data-set-locale='fr']").click();
	await page.waitForLoadState("networkidle");
	await expect(page.locator("html")).toHaveAttribute("lang", "fr");
	await expect(page.locator(".shelf-count").first()).toContainText("1 livre");

	await page.locator(".lang-btn").click();
	await page.locator("[data-set-locale='en']").click();
	await page.waitForLoadState("networkidle");
	await expect(page.locator("html")).toHaveAttribute("lang", "en");
	await expect(page.locator(".shelf-count").first()).toContainText("1 book");
});

test("persists reader display preferences", async ({ page }) => {
	await signIn(page);
	await page.locator(".continue").click();
	await page.waitForURL("**/read/**");
	await expect(page.locator('[data-reader][data-state="ready"]')).toBeVisible();

	await page.locator(".reader-tool").click();
	await page.locator('input[name="face"][value="mincho"]').check({ force: true });
	await page.locator('input[name="paper"][value="sepia"]').check({ force: true });
	await page.reload();
	await expect(page.locator('[data-reader][data-state="ready"]')).toBeVisible();
	await expect(page.locator("[data-reader]")).toHaveAttribute("data-face", "mincho");
	await expect(page.locator("[data-reader]")).toHaveAttribute("data-paper", "sepia");
});

test("a page turned while offline reaches the reader's other devices once the book is reopened", async ({
	page,
	browser,
}) => {
	const progressUrl = "**/_emdash/api/plugins/lukurauha-shelf/progress";
	const count = page.locator("[data-reader-count]");
	await signIn(page);
	await page.locator(".continue").click();
	await page.waitForURL("**/read/**");
	await expect(page.locator('[data-reader][data-state="ready"]')).toBeVisible();
	const bookUrl = page.url();

	await page.route(progressUrl, (route) => route.abort());
	const failedSave = page.waitForEvent("requestfailed", (req) =>
		req.url().includes("/_emdash/api/plugins/lukurauha-shelf/progress"),
	);
	const before = Number((await count.textContent())?.split(" /")[0]);
	await page.keyboard.press("ArrowRight");
	await expect(count).toContainText(`${before + 1} /`);
	await failedSave;
	await page.unroute(progressUrl);

	const resync = page.waitForResponse(
		(res) =>
			res.url().includes("/_emdash/api/plugins/lukurauha-shelf/progress") &&
			res.request().method() === "POST",
	);
	await page.reload();
	await expect(page.locator('[data-reader][data-state="ready"]')).toBeVisible();
	await expect(count).toContainText(`${before + 1} /`);
	expect((await resync).ok()).toBe(true);

	const otherDevice = await browser.newContext();
	try {
		const otherPage = await otherDevice.newPage();
		await signIn(otherPage);
		await otherPage.goto(bookUrl);
		await expect(otherPage.locator('[data-reader][data-state="ready"]')).toBeVisible();
		await expect(otherPage.locator("[data-reader-count]")).toContainText(`${before + 1} /`);
	} finally {
		await otherDevice.close();
	}
});

test("a writer publishes a draft from the shelf menu", async ({ page }) => {
	await signIn(page);
	await expect(page.locator("[data-draft-id]")).toHaveCount(1);
	const dialogs: string[] = [];
	page.on("dialog", (dialog) => {
		dialogs.push(dialog.message());
		void dialog.dismiss();
	});
	const draftStatus = page.locator("[data-draft-status]");
	await page.route("**/preview-url", (route) => route.fulfill({ status: 500 }));
	await page.locator("[data-draft-id]").click();
	await expect(draftStatus).toHaveText("Could not open the draft. Wait a moment and try again.");
	await expect(draftStatus).toHaveAttribute("data-tone", "error");
	await page.unroute("**/preview-url");
	await page.route("**/publish", (route) => route.fulfill({ status: 500 }));
	await page.locator("[data-draft-id] ~ .shelf-book-meta .shelf-more").click();
	await page.getByRole("button", { name: "Publish to the shelf" }).click();
	await expect(draftStatus).toHaveText("Could not publish the book. Wait a moment and try again.");
	expect(dialogs).toEqual([]);
	await page.unroute("**/publish");
	await page.getByRole("button", { name: "Publish to the shelf" }).click();
	await page.waitForLoadState("load");
	await expect(page.locator("[data-draft-id]")).toHaveCount(0);
	await expect(page.locator(".shelf-count").first()).toContainText("2 books");
});

test("a writer whose session expired keeps the pasted text after signing in again", async ({
	page,
}) => {
	await signIn(page);
	const text = "# Kept Through Sign-in\n\nThis paste must survive an expired session.";
	await page.route(
		"**/_emdash/api/content/books",
		(route) =>
			route.request().method() === "POST"
				? route.fulfill({ status: 401, body: "" })
				: route.continue(),
		{ times: 1 },
	);
	await page.getByRole("button", { name: "Add book" }).click();
	await page.getByRole("button", { name: "Paste text to read" }).first().click();
	await page.locator("dialog[open] [data-receive-text]").fill(text);
	await page.locator("dialog[open] [data-receive-paste]").click();
	await page.waitForURL((u) => u.pathname === "/_emdash/admin/login");
	expect(new URL(page.url()).searchParams.get("redirect")).toBe("/");

	await signIn(page);
	await expect(page.locator("dialog[open] [data-receive-text]")).toHaveValue(text);

	await page.reload();
	await expect(page.locator("dialog[open] [data-receive-text]")).toHaveCount(0);

	await page.evaluate(() => {
		sessionStorage.setItem("lukurauha-shelf:kept-paste:/other/:books", "Other shelf paste");
	});
	await page.reload();
	await expect(page.locator("dialog[open] [data-receive-text]")).toHaveCount(0);
	const untouchedOtherKey = await page.evaluate(() => {
		const value = sessionStorage.getItem("lukurauha-shelf:kept-paste:/other/:books");
		sessionStorage.removeItem("lukurauha-shelf:kept-paste:/other/:books");
		return value;
	});
	expect(untouchedOtherKey).toBe("Other shelf paste");
});

test("a writer can copy a paste when storage is full and the session expires", async ({ page }) => {
	await signIn(page);
	const text = "# Unsaved text\n\nKeep this available for copying.";

	await page.evaluate(() => {
		sessionStorage.setItem = () => {
			throw new DOMException("Quota exceeded", "QuotaExceededError");
		};
	});
	await page.route(
		"**/_emdash/api/content/books",
		(route) =>
			route.request().method() === "POST"
				? route.fulfill({ status: 401, body: "" })
				: route.continue(),
		{ times: 1 },
	);
	await page.getByRole("button", { name: "Add book" }).click();
	await page.getByRole("button", { name: "Paste text to read" }).first().click();
	await page.locator("dialog[open] [data-receive-text]").fill(text);
	await page.locator("dialog[open] [data-receive-paste]").click();
	await expect(page).toHaveURL((u) => u.pathname === "/");
	await expect(page.locator("dialog[open] [data-receive-text]")).toHaveValue(text);
	await expect(page.locator("dialog[open] [data-receive-paste-status]")).toHaveText(
		"Sign in to add books. Copy your text before leaving this page.",
	);
	await expect(page.locator("dialog[open] [data-receive-paste]")).not.toHaveAttribute(
		"aria-busy",
		"true",
	);
});

test("an admin renames, recounts, and hides the shelf heading from the plugin settings", async ({
	page,
	browser,
	baseURL,
}) => {
	await signIn(page);
	const saveSettings = async (values: Record<string, unknown>) => {
		const res = await page.request.put("/_emdash/api/admin/plugins/lukurauha-shelf/settings", {
			headers: { "X-EmDash-Request": "1" },
			data: { values },
		});
		expect(res.ok()).toBe(true);
	};
	const guestShelf = async (run: (guestPage: Page) => Promise<void>) => {
		const guest = await browser.newContext();
		try {
			await guest.addCookies([{ name: "lukurauha-locale", value: "ja", url: baseURL! }]);
			const guestPage = await guest.newPage();
			await guestPage.goto("/");
			await expect(guestPage.locator("html")).toHaveAttribute("lang", "ja");
			await run(guestPage);
		} finally {
			await guest.close();
		}
	};

	try {
		await saveSettings({
			shelfHeadingJa: "ブログ",
			guestLedeJa: "Shelf の更新や設計の背景を書いています。",
			bookCountJa: "{count}記事",
		});
		await guestShelf(async (guestPage) => {
			await expect(guestPage.getByRole("heading", { level: 2, name: /ブログ/ })).toBeVisible();
			await expect(guestPage.locator(".shelf-count")).toHaveText("2記事");
			await expect(guestPage.getByText("Shelf の更新や設計の背景を書いています。")).toBeVisible();
		});

		await saveSettings({ showBookCount: false });
		await guestShelf(async (guestPage) => {
			await expect(guestPage.getByRole("heading", { level: 2, name: "ブログ" })).toBeVisible();
			await expect(guestPage.locator(".shelf-count")).toHaveCount(0);
		});

		await saveSettings({ showShelfHeader: false });
		await guestShelf(async (guestPage) => {
			await expect(guestPage.getByRole("heading", { level: 2 })).toHaveCount(0);
			await expect(guestPage.getByText("Shelf の更新や設計の背景を書いています。")).toHaveCount(0);
			await expect(guestPage.getByRole("region", { name: "ブログ" })).toBeVisible();
			await expect(guestPage.locator(".shelf-book")).toHaveCount(2);
		});
	} finally {
		await saveSettings({
			showShelfHeader: true,
			showBookCount: true,
			shelfHeadingJa: "",
			guestLedeJa: "",
			bookCountJa: "",
		});
	}

	await guestShelf(async (guestPage) => {
		await expect(guestPage.locator(".shelf-count")).toHaveText("2冊");
		await expect(
			guestPage.getByText("ここに並ぶ本は、だれでもサインインせずに1ページずつめくって読めます。"),
		).toBeVisible();
	});
});

test("a book that fits on one page counts as finished once opened", async ({ page }) => {
	await page.setViewportSize({ width: 1280, height: 800 });
	await signIn(page);

	const progressPromise = page.waitForResponse(
		(res) =>
			res.url().includes("/_emdash/api/plugins/lukurauha-shelf/progress") &&
			res.request().method() === "POST",
	);
	await page.locator("[data-open-add]").click();
	await pasteBook(page, "# Short Note\n\nA few words that fit on a single page.");
	await expect(page.locator('[data-reader][data-state="ready"]')).toBeVisible();
	await expect(page.locator("[data-reader-count]")).toHaveText("1 / 1");
	const progress = await progressPromise;
	expect(progress.ok()).toBe(true);
	expect(progress.request().postDataJSON().progress.ratio).toBe(1);

	await page.locator(".reader-publish").click();
	await page.waitForURL((u) => u.pathname.startsWith("/read/") && !u.searchParams.has("_preview"));
	await page.goto("/");
	await expect(
		page.locator(".shelf-book").filter({ hasText: "Short Note" }).locator(".shelf-book-state"),
	).toHaveText("Finished");
});

test("a writer retries a failed file import with the same file and cannot start a second import while one is opening", async ({
	page,
}) => {
	await signIn(page);
	let creates = 0;
	let release: () => void = () => {};
	const released = new Promise<void>((resolve) => {
		release = resolve;
	});
	await page.route("**/_emdash/api/content/books", async (route) => {
		if (route.request().method() !== "POST") return route.fallback();
		creates++;
		if (creates === 1) return route.abort("internetdisconnected");
		await released;
		return route.fallback();
	});
	const file = {
		name: "retry-book.md",
		mimeType: "text/markdown",
		buffer: Buffer.from("# Retry Book\n\nThe first attempt fails, the second one opens."),
	};

	await page.locator("[data-open-add]").first().click();
	const sheet = page.locator("dialog[open]");
	const input = sheet.locator("[data-receive-file]");
	await input.setInputFiles(file);
	await expect(sheet.locator("[data-receive-status]")).toHaveText(
		"Could not open the book. Wait a moment and try again.",
	);
	await expect(input).toHaveValue("");
	await expect(input).toBeEnabled();

	await input.setInputFiles(file);
	await expect(sheet.locator("[data-receive-status]")).toHaveText("Opening book…");
	await expect(input).toBeDisabled();
	await expect(sheet.locator(".receive-file")).toHaveAttribute("aria-busy", "true");
	release();

	await page.waitForURL((u) => u.pathname.startsWith("/read/") && u.searchParams.has("_preview"));
	await expect(page.locator("[data-reader-track] h1")).toHaveText("Retry Book");
	expect(creates).toBe(2);
});

test("restoring the shelf from bfcache re-enables file import after a pending navigation", async ({
	page,
}) => {
	await signIn(page);
	let abortPending = () => {};
	await page.route("**/_emdash/api/content/books", (route) => {
		if (route.request().method() !== "POST") return route.fallback();
		return new Promise<void>((resolve) => {
			abortPending = () => {
				void route.abort().catch(() => {});
				resolve();
			};
		});
	});
	const file = {
		name: "bfcache-book.md",
		mimeType: "text/markdown",
		buffer: Buffer.from("# Bfcache Book\n\nReturning with Back must reset the file input."),
	};

	try {
		await page.locator("[data-open-add]").first().click();
		const sheet = page.locator("dialog[open]");
		const input = sheet.locator("[data-receive-file]");
		await input.setInputFiles(file);
		await expect(sheet.locator("[data-receive-status]")).toHaveText("Opening book…");
		await expect(input).toBeDisabled();
		await expect(sheet.locator(".receive-file")).toHaveAttribute("aria-busy", "true");

		await page.evaluate(() =>
			window.dispatchEvent(new PageTransitionEvent("pageshow", { persisted: true })),
		);

		await expect(input).toBeEnabled();
		await expect(sheet.locator(".receive-file")).not.toHaveAttribute("aria-busy", "true");
		await expect(sheet.locator("[data-receive-status]")).toHaveText("");
	} finally {
		abortPending();
	}
});

test("signing out stays on settings with a message when logout fails, and signs out when it succeeds", async ({
	page,
}) => {
	await signIn(page);
	await page.goto("/settings/");
	const signOut = page.getByRole("button", { name: "Sign out" });

	await page.route("**/_emdash/api/auth/logout", (route) => route.fulfill({ status: 500 }));
	await signOut.click();
	await expect(page.getByRole("status").filter({ hasText: "Could not sign out." })).toHaveText(
		"Could not sign out. Wait a moment and try again.",
	);
	await expect(page).toHaveURL(/\/settings\/$/);
	await expect(signOut).toBeEnabled();
	await expect(page.locator("[data-admin-link]")).toBeVisible();

	await page.unroute("**/_emdash/api/auth/logout");
	await signOut.click();
	await expect(page.locator("[data-login-link]")).toBeVisible();
	await expect(signOut).toHaveCount(0);
});

test("a failed shelf load offers a reload instead of the empty-shelf intro", async ({ page }) => {
	const db = new DatabaseSync("demos/shelf/e2e-test.db");
	db.exec(
		"ALTER TABLE ec_books RENAME TO ec_books_held; CREATE VIEW ec_books AS SELECT *, lukurauha_unavailable() AS unavailable FROM ec_books_held",
	);
	try {
		const response = await page.goto("/");
		expect(response?.status()).toBe(503);
		await expect(page.getByRole("alert")).toContainText("Could not load all the books.");
		await expect(page.getByText("No books on this shelf yet.")).toHaveCount(0);
	} finally {
		db.exec("DROP VIEW ec_books; ALTER TABLE ec_books_held RENAME TO ec_books");
		db.close();
	}
	await page.getByRole("alert").getByRole("link", { name: "Reload" }).click();
	await expect(page.locator(".shelf-book").first()).toBeVisible();
	await expect(page.getByRole("alert")).toHaveCount(0);
});

test("tabbing to a link on another page turns the reader to that page", async ({ page }) => {
	await signIn(page);
	await page.getByRole("button", { name: "Add book" }).click();
	await pasteBook(
		page,
		[
			"# Linked Book",
			"Paragraph 1 cites [opening source](https://example.com/1) to read later.",
			...Array.from({ length: 45 }, (_, i) =>
				i < 30
					? `Paragraph ${i + 2}. On a quiet evening, a long piece of writing reads comfortably one page at a time without endless scrolling.`
					: `Paragraph ${i + 2} cites [source ${i + 2}](https://example.com/${i + 2}) to read later.`,
			),
			`Closing note cites [spanning source ${Array.from({ length: 200 }, (_, i) => `word${i + 1}`).join(" ")} end](https://example.com/span) across columns.`,
		].join("\n\n"),
	);
	await page.setViewportSize({ width: 390, height: 844 });
	await page.reload();
	await expect(page.locator('[data-reader][data-state="ready"]')).toBeVisible();
	await page.keyboard.press("ArrowRight");
	await expect(page.locator("[data-reader-count]")).toContainText("2 /");

	const openingLink = page.getByRole("link", { name: "opening source" });
	const laterLink = page.getByRole("link", { name: "source 32" });
	await expect(openingLink).not.toBeInViewport();
	await expect(laterLink).not.toBeInViewport();
	for (let i = 0; i < 30; i++) {
		await page.keyboard.press("Tab");
		if (await laterLink.evaluate((a) => a === document.activeElement)) break;
	}
	await expect(laterLink).toBeFocused();

	const viewport = page.locator("[data-reader-viewport]");
	await expect(laterLink).toBeInViewport();
	await expect.poll(() => viewport.evaluate((v) => v.scrollLeft)).toBe(0);
	const pageOfLink = (locator: ReturnType<Page["locator"]>) =>
		locator.evaluate((a) => {
			const v = document.querySelector("[data-reader-viewport]")!;
			const t = document.querySelector<HTMLElement>("[data-reader-track]")!;
			const left = a.getClientRects()[0].left - t.getBoundingClientRect().left;
			const index = Math.floor((left + 1) / (v.clientWidth + 64));
			return `${index + 1} / `;
		});
	await expect
		.poll(async () =>
			(await page.locator("[data-reader-count]").textContent())?.startsWith(
				await pageOfLink(laterLink),
			),
		)
		.toBe(true);
	expect(Number.parseInt(await pageOfLink(laterLink))).toBeGreaterThan(2);

	await page.keyboard.press("Shift+Tab");
	await expect(openingLink).toBeFocused();
	await expect(openingLink).toBeInViewport();
	await expect.poll(() => viewport.evaluate((v) => v.scrollLeft)).toBe(0);
	await expect(page.locator("[data-reader-count]")).toContainText("1 / ");

	const spanLink = page.getByRole("link", { name: /^spanning source/ });
	const [firstSpanPage, lastSpanPage] = await spanLink.evaluate((a) => {
		const v = document.querySelector("[data-reader-viewport]")!;
		const t = document.querySelector<HTMLElement>("[data-reader-track]")!;
		const base = t.getBoundingClientRect().left;
		const pages = [...a.getClientRects()]
			.filter((r) => r.width || r.height)
			.map((r) => Math.floor((r.left - base + 1) / (v.clientWidth + 64)));
		return [Math.min(...pages), Math.max(...pages)];
	});
	expect(lastSpanPage).toBeGreaterThan(firstSpanPage);

	const count = page.locator("[data-reader-count]");
	for (let i = 0; i < 30; i++) {
		if ((await count.textContent())?.startsWith(`${lastSpanPage + 1} / `)) break;
		await page.keyboard.press("ArrowRight");
	}
	await expect(count).toContainText(`${lastSpanPage + 1} / `);
	await spanLink.focus();
	await expect(spanLink).toBeFocused();
	await expect(count).toContainText(`${lastSpanPage + 1} / `);
	await expect.poll(() => viewport.evaluate((v) => v.scrollLeft)).toBe(0);
});

test("pages added by images that load after the reader opens can be turned to", async ({
	page,
}) => {
	const held: Array<() => Promise<void>> = [];
	await page.route("**/late-images/*.svg", (route) => {
		held.push(() =>
			route.fulfill({
				contentType: "image/svg+xml",
				body: '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="1200"><rect width="600" height="1200" fill="#888"/></svg>',
			}),
		);
	});
	await page.setViewportSize({ width: 390, height: 800 });
	await signIn(page);
	await page.locator("[data-open-add]").click();
	await pasteBook(
		page,
		[
			"# Late Pictures",
			...Array.from(
				{ length: 8 },
				(_, i) => `Plate ${i + 1} follows.\n\n![Plate ${i + 1}](/late-images/${i + 1}.svg)`,
			),
			"The closing line of the book.",
		].join("\n\n"),
	);
	await expect(page.locator('[data-reader][data-state="ready"]')).toBeVisible();
	await expect.poll(() => held.length).toBe(8);

	await Promise.all(held.map((release) => release()));
	await expect
		.poll(() =>
			page
				.locator("[data-reader-track] img")
				.evaluateAll((imgs) => imgs.every((img) => (img as HTMLImageElement).naturalWidth > 0)),
		)
		.toBe(true);

	const closing = page.getByText("The closing line of the book.");
	const next = page.locator('[data-turn="next"]');
	for (let i = 0; i < 20 && (await next.isEnabled()); i++) await page.keyboard.press("ArrowRight");
	await expect(next).toBeDisabled();
	await expect(closing).toBeInViewport();
});

test("images loading above the current page keep the reader on the same passage", async ({
	page,
}) => {
	const held: Array<() => Promise<void>> = [];
	await page.route("**/above-images/*.svg", (route) => {
		held.push(() =>
			route.fulfill({
				contentType: "image/svg+xml",
				body: '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="1200"><rect width="600" height="1200" fill="#888"/></svg>',
			}),
		);
	});
	await page.setViewportSize({ width: 390, height: 800 });
	await signIn(page);
	await page.locator("[data-open-add]").click();
	await pasteBook(
		page,
		[
			"# Above Pictures",
			...Array.from({ length: 4 }, (_, i) => `![Above ${i + 1}](/above-images/${i + 1}.svg)`),
			...Array.from(
				{ length: 35 },
				(_, i) =>
					`Paragraph ${i + 1}. On a quiet evening, a long piece of writing reads comfortably one page at a time without endless scrolling.`,
			),
		].join("\n\n"),
	);
	await expect(page.locator('[data-reader][data-state="ready"]')).toBeVisible();
	await expect.poll(() => held.length).toBe(4);

	await page.keyboard.press("ArrowRight");
	await page.keyboard.press("ArrowRight");
	const count = page.locator("[data-reader-count]");
	await expect(count).toContainText("3 / ");
	await expect
		.poll(() =>
			page.evaluate(() => {
				const v = document.querySelector("[data-reader-viewport]")!;
				const t = document.querySelector<HTMLElement>("[data-reader-track]")!;
				return (
					t.getAnimations().every((a) => a.playState === "finished") &&
					Math.round(-new DOMMatrix(getComputedStyle(t).transform).m41) === 2 * (v.clientWidth + 64)
				);
			}),
		)
		.toBe(true);

	const firstVisibleParagraph = () =>
		page.evaluate(() => {
			const box = document.querySelector("[data-reader-viewport]")!.getBoundingClientRect();
			const paragraphs = document.querySelectorAll<HTMLParagraphElement>("[data-reader-track] p");
			for (const p of paragraphs) {
				const visible = [...p.getClientRects()].some(
					(r) =>
						r.width > 0 &&
						r.height > 0 &&
						r.right > box.left + 1 &&
						r.left < box.right - 1 &&
						r.bottom > box.top &&
						r.top < box.bottom,
				);
				if (!visible) continue;
				const match = p.textContent?.match(/Paragraph \d+/)?.[0];
				if (match) return match;
			}
			return null;
		});

	const anchor = await firstVisibleParagraph();
	expect(anchor).toMatch(/^Paragraph \d+$/);

	await Promise.all(held.map((release) => release()));
	await expect
		.poll(() =>
			page
				.locator("[data-reader-track] img")
				.evaluateAll((imgs) => imgs.every((img) => (img as HTMLImageElement).naturalWidth > 0)),
		)
		.toBe(true);

	await expect
		.poll(async () => Number((await count.textContent())?.split(" /")[0]))
		.toBeGreaterThan(3);
	await expect(
		page.locator("[data-reader-track] p", { hasText: new RegExp(`^${anchor}\\.`) }),
	).toBeInViewport();
});

test("imported term explanations stay beside the original text for guest readers", async ({
	page,
	browser,
}) => {
	await signIn(page);
	const addBook = page.locator("[data-open-add]");
	if (await addBook.isVisible()) await addBook.click();
	await pasteBook(
		page,
		[
			"# Connected devices",
			"",
			"IoT[^iot] devices can send measurements to an MQTT broker.",
			"",
			...LONG_BOOK.split("\n").slice(2),
			"",
			"[^iot]: Internet of Things. Devices connected to a network can exchange data.",
		].join("\n"),
	);
	await expect(page.getByRole("button", { name: "IoT" })).toBeVisible();
	const slug = decodeURIComponent(new URL(page.url()).pathname.replace(/^\/read\/|\/$/g, ""));
	const id = await entryIdBySlug(page, slug);
	const endpoint = `/_emdash/api/content/books/${id}`;
	const headers = { "X-EmDash-Request": "1" };
	const existing = await page.request.get(endpoint, { headers });
	expect(existing.ok()).toBe(true);
	const {
		data: { item, _rev },
	} = await existing.json();
	const updated = await page.request.put(endpoint, {
		headers,
		data: {
			_rev,
			data: {
				...item.data,
				notes: [
					{
						id: "iot",
						term: "IoT",
						body: "Internet of Things. Devices can exchange data over a network.",
					},
				],
			},
		},
	});
	expect(updated.ok()).toBe(true);
	await page.goto(await previewUrl(page, id));
	await page.getByRole("button", { name: "IoT" }).click();
	await expect(page.getByRole("note")).toContainText("Devices can exchange data over a network.");
	await page.keyboard.press("Escape");
	await page.locator(".reader-publish").click();
	await page.waitForURL((url) => !url.searchParams.has("_preview"));

	for (const colorScheme of ["light", "dark"] as const) {
		const guest = await browser.newContext({
			viewport: { width: 390, height: 844 },
			colorScheme,
			reducedMotion: "reduce",
			hasTouch: colorScheme === "dark",
		});
		try {
			const reader = await guest.newPage();
			await reader.goto(page.url());
			await expect(reader.locator('[data-reader][data-state="ready"]')).toBeVisible();
			await reader.evaluate(() => document.fonts.ready);
			const term = reader.getByRole("button", { name: "IoT" });
			const note = reader.getByRole("note");
			const folio = reader.locator("[data-reader-count]");
			const original = await folio.innerText();
			if (colorScheme === "light") {
				await term.hover();
				await expect(note).toBeVisible();
				await reader.keyboard.press("Escape");
				await term.press("Space");
			} else {
				await term.tap();
			}
			await expect(note).toContainText("Devices can exchange data over a network.");
			await reader.evaluate(() => document.fonts.dispatchEvent(new Event("loadingdone")));
			await expect(note).toBeVisible();
			await expect(folio).toHaveText(original);
			if (colorScheme === "dark") await reader.touchscreen.tap(365, 450);
			else await reader.keyboard.press("Escape");
			await expect(note).toBeHidden();
			await expect(folio).toHaveText(original);
			await reader.keyboard.press("ArrowRight");
			await expect(folio).toContainText("2 /");
			await reader.keyboard.press("Home");
			await expect(folio).toHaveText(original);
			await reader.getByRole("button", { name: "Display settings" }).click();
			await reader.getByRole("checkbox", { name: "Term explanations" }).uncheck();
			await expect(term).toHaveCount(0);
			await expect(reader.locator("[data-reader-track] p").first()).toContainText("IoT devices");
			await expect(folio).toHaveText(original);
		} finally {
			await guest.close();
		}
	}
});

const waitForPage = async (page: Page, index: number) => {
	await expect
		.poll(() =>
			page.evaluate((target) => {
				const v = document.querySelector<HTMLElement>("[data-reader-viewport]")!;
				const t = document.querySelector<HTMLElement>("[data-reader-track]")!;
				return (
					v.dataset.instant === undefined &&
					t.getAnimations().every((a) => a.playState === "finished") &&
					Math.round(-new DOMMatrix(getComputedStyle(t).transform).m41) ===
						target * (v.clientWidth + 64)
				);
			}, index),
		)
		.toBe(true);
};

async function settledReaderPage(page: Page) {
	await page.evaluate(async () => {
		await document.fonts.ready;
		await new Promise(requestAnimationFrame);
		await new Promise(requestAnimationFrame);
	});
	const count = (await page.locator("[data-reader-count]").textContent()) ?? "";
	const current = Number(count.split(" / ")[0]);
	expect(current).toBeGreaterThan(0);
	await waitForPage(page, current - 1);
	return current;
}

const visibleRange = (page: Page) =>
	page.evaluate(() => {
		const box = document.querySelector("[data-reader-viewport]")!.getBoundingClientRect();
		const track = document.querySelector("[data-reader-track]")!;
		const overlaps = (rect: DOMRect) =>
			rect.width > 0 &&
			rect.height > 0 &&
			rect.right > box.left + 1 &&
			rect.left < box.right - 1 &&
			rect.bottom > box.top &&
			rect.top < box.bottom;
		const range = document.createRange();
		const walker = document.createTreeWalker(track, NodeFilter.SHOW_TEXT);
		let index = 0;
		let textOffset = 0;
		let firstOffset = -1;
		let firstVisible = -1;
		let lastVisible = -1;
		let opening = "";
		for (let node = walker.nextNode(); node; node = walker.nextNode()) {
			if (!(node instanceof Text)) continue;
			const nodeOffset = textOffset;
			textOffset += node.length;
			if (!/\S/.test(node.data)) continue;
			range.selectNodeContents(node);
			const nodeVisible = [...range.getClientRects()].some(overlaps);
			for (let i = 0; i < node.data.length; i += 1) {
				const ch = node.data.charAt(i);
				if (/\s/.test(ch)) continue;
				if (nodeVisible) {
					const code = node.data.charCodeAt(i);
					const end = Math.min(node.data.length, i + (code >= 0xd800 && code <= 0xdbff ? 2 : 1));
					range.setStart(node, i);
					range.setEnd(node, end);
					if ([...range.getClientRects()].some(overlaps)) {
						if (firstVisible < 0) {
							firstOffset = nodeOffset + i;
							firstVisible = index;
						}
						lastVisible = index;
						if (opening.length < 24) opening += ch;
					}
				}
				index += 1;
			}
		}
		return { firstOffset, firstVisible, lastVisible, opening };
	});

test("dismissing Aa display settings on exposed text does not turn the page on phones or spreads", async ({
	browser,
}) => {
	const phone = await browser.newContext({
		hasTouch: true,
		viewport: { width: 390, height: 844 },
		reducedMotion: "reduce",
	});
	try {
		const page = await phone.newPage();
		await page.goto("/sample/");
		await expect(page.locator('[data-reader][data-state="ready"]')).toBeVisible();
		await expect(page.locator("[data-reader]")).toHaveAttribute("data-chrome", "hidden");

		const count = page.locator("[data-reader-count]");
		const settings = page.locator("#reader-settings");
		const aa = page.locator(".reader-tool");
		await page.keyboard.press("ArrowRight");
		await page.keyboard.press("ArrowRight");
		await expect(count).toContainText("3 / ");
		expect(await settledReaderPage(page)).toBe(3);
		const initialPassage = await visibleRange(page);
		expect(initialPassage.opening.length).toBeGreaterThanOrEqual(20);

		for (const [x, y] of [
			[320, 215],
			[70, 215],
			[195, 215],
		] as const) {
			await aa.tap();
			await expect(settings).toBeVisible();
			await page.touchscreen.tap(x, y);
			await expect(settings).toBeHidden();
			await expect(count).toContainText("3 / ");
			await expect(page.locator("[data-reader]")).toHaveAttribute("data-chrome", "hidden");
			expect(await visibleRange(page)).toEqual(initialPassage);
		}

		await aa.tap();
		await expect(settings).toBeVisible();
		await settings.locator('[data-size="1"]').tap();
		await expect(page.locator("[data-size-value]")).toHaveText("110%");
		await settledReaderPage(page);
		const resizedCount = await count.textContent();
		const resizedPassage = await visibleRange(page);
		expect(resizedPassage.firstVisible).toBeLessThanOrEqual(initialPassage.firstVisible);
		expect(resizedPassage.lastVisible).toBeGreaterThanOrEqual(initialPassage.firstVisible);

		await page.touchscreen.tap(320, 215);
		await expect(settings).toBeHidden();
		await expect(count).toHaveText(resizedCount ?? "");
		expect(await visibleRange(page)).toEqual(resizedPassage);

		await expect
			.poll(() =>
				page.evaluate(() => {
					const bookId = document.querySelector<HTMLElement>("[data-reader]")?.dataset.bookId ?? "";
					const raw = localStorage.getItem(`lukurauha-progress:${bookId}`);
					return raw ? (JSON.parse(raw) as { ratio: number }).ratio : 0;
				}),
			)
			.toBeGreaterThan(0);

		await page.reload();
		await expect(page.locator('[data-reader][data-state="ready"]')).toBeVisible();
		await expect(page.locator("[data-size-value]")).toHaveText("110%");
		const pageNum = await settledReaderPage(page);
		const resumedPassage = await visibleRange(page);
		expect(resumedPassage.firstVisible).toBeLessThanOrEqual(initialPassage.firstVisible);
		expect(resumedPassage.lastVisible).toBeGreaterThanOrEqual(initialPassage.firstVisible);
		await page.touchscreen.tap(350, 215);
		await expect(count).toContainText(`${pageNum + 1} / `);

		await aa.tap();
		await expect(settings).toBeVisible();
		await aa.tap();
		await expect(settings).toBeHidden();

		await aa.tap();
		await expect(settings).toBeVisible();
		await page.keyboard.press("Escape");
		await expect(settings).toBeHidden();

		await page.keyboard.press("ArrowLeft");
		await expect(count).toContainText(`${pageNum} / `);
		await page.keyboard.press("ArrowRight");
		await expect(count).toContainText(`${pageNum + 1} / `);
	} finally {
		await phone.close();
	}

	const desktop = await browser.newContext({
		viewport: { width: 1280, height: 800 },
		reducedMotion: "reduce",
	});
	try {
		const page = await desktop.newPage();
		await page.goto("/sample/");
		await expect(page.locator('[data-reader][data-state="ready"]')).toBeVisible();
		const count = page.locator("[data-reader-count]");
		const settings = page.locator("#reader-settings");
		const aa = page.locator(".reader-tool");
		await page.keyboard.press("ArrowRight");
		await page.keyboard.press("ArrowRight");
		await expect(count).toContainText("3 / ");
		expect(await settledReaderPage(page)).toBe(3);
		const initialPassage = await visibleRange(page);

		for (const [x, y] of [
			[1100, 620],
			[180, 300],
			[640, 300],
		] as const) {
			await aa.click();
			await expect(settings).toBeVisible();
			await page.mouse.click(x, y);
			await expect(settings).toBeHidden();
			await expect(count).toContainText("3 / ");
			expect(await visibleRange(page)).toEqual(initialPassage);
		}

		await page.mouse.click(1200, 300);
		await expect(count).toContainText("4 / ");
		await page.keyboard.press("ArrowLeft");
		await expect(count).toContainText("3 / ");
	} finally {
		await desktop.close();
	}
});

test("horizontal touch swipes turn pages without cancelling while vertical scroll, pinch, text selection, and links stay safe", async ({
	browser,
}) => {
	const context = await browser.newContext({
		hasTouch: true,
		viewport: { width: 390, height: 844 },
		reducedMotion: "reduce",
	});
	try {
		const page = await context.newPage();
		const cdp = await context.newCDPSession(page);

		const swipe = async (x0: number, y0: number, x1: number, y1: number, steps = 6) => {
			await cdp.send("Input.dispatchTouchEvent", {
				type: "touchStart",
				touchPoints: [{ x: x0, y: y0, id: 1 }],
			});
			for (let i = 1; i <= steps; i += 1) {
				await cdp.send("Input.dispatchTouchEvent", {
					type: "touchMove",
					touchPoints: [
						{
							x: x0 + ((x1 - x0) * i) / steps,
							y: y0 + ((y1 - y0) * i) / steps,
							id: 1,
						},
					],
				});
				await page.waitForTimeout(16);
			}
			await cdp.send("Input.dispatchTouchEvent", {
				type: "touchEnd",
				touchPoints: [],
			});
		};

		const pinch = async () => {
			await cdp.send("Input.dispatchTouchEvent", {
				type: "touchStart",
				touchPoints: [
					{ x: 160, y: 400, id: 1 },
					{ x: 230, y: 400, id: 2 },
				],
			});
			for (let i = 1; i <= 5; i += 1) {
				await cdp.send("Input.dispatchTouchEvent", {
					type: "touchMove",
					touchPoints: [
						{ x: 160 - i * 14, y: 400, id: 1 },
						{ x: 230 + i * 14, y: 400, id: 2 },
					],
				});
				await page.waitForTimeout(16);
			}
			await cdp.send("Input.dispatchTouchEvent", {
				type: "touchEnd",
				touchPoints: [],
			});
		};

		await page.goto("/sample/");
		await expect(page.locator('[data-reader][data-state="ready"]')).toBeVisible();
		const count = page.locator("[data-reader-count]");
		await expect(count).toContainText("1 / ");

		await page.touchscreen.tap(350, 300);
		await expect(count).toContainText("2 / ");

		await swipe(310, 300, 86, 308);
		await expect(count).toContainText("3 / ");

		await swipe(78, 300, 286, 308);
		await expect(count).toContainText("2 / ");

		await swipe(200, 520, 206, 240);
		await expect(count).toContainText("2 / ");

		await page.evaluate(() => {
			const p = document.querySelector("[data-reader-track] p");
			if (!p?.firstChild) throw new Error("missing paragraph text");
			const range = document.createRange();
			range.setStart(p.firstChild, 0);
			range.setEnd(p.firstChild, Math.min(4, p.firstChild.textContent?.length ?? 0));
			const sel = window.getSelection();
			sel?.removeAllRanges();
			sel?.addRange(range);
		});
		await swipe(310, 300, 86, 308);
		await expect(count).toContainText("2 / ");
		await page.evaluate(() => window.getSelection()?.removeAllRanges());

		await page.keyboard.press("ArrowRight");
		await expect(count).toContainText("3 / ");

		const colophonLink = page.locator(".book-colophon a");
		await colophonLink.focus();
		await expect(colophonLink).toBeInViewport();
		const linkPage = await count.innerText();
		await context.route("https://www.aozora.gr.jp/**", (route) =>
			route.fulfill({ contentType: "text/html", body: "<!doctype html><title>Aozora</title>" }),
		);
		const [popup] = await Promise.all([context.waitForEvent("page"), colophonLink.tap()]);
		await expect(popup).toHaveURL(/aozora\.gr\.jp/);
		await popup.close();
		await expect(count).toHaveText(linkPage);

		await page.keyboard.press("Home");
		await page.keyboard.press("ArrowRight");
		await expect(count).toContainText("2 / ");
		await pinch();
		await expect(count).toContainText("2 / ");
	} finally {
		await context.close();
	}
});

test("continuing a book across phone and desktop layouts preserves the visible passage without skipping unread text", async ({
	browser,
}) => {
	const longJa = readFileSync("acceptance/books/long-ja.md", "utf8");

	const turnAndSave = async (page: Page, targetPage: number) => {
		const count = page.locator("[data-reader-count]");
		const parse = (text: string | null) => {
			const [current, total] = (text ?? "").split(" / ").map(Number);
			return { current, total };
		};
		await settledReaderPage(page);
		const { total } = parse(await count.textContent());
		const expectedRatio = total > 1 ? (targetPage - 1) / (total - 1) : 1;
		const saved = page.waitForResponse((res) => {
			if (
				!res.url().includes("/_emdash/api/plugins/lukurauha-shelf/progress") ||
				res.request().method() !== "POST"
			) {
				return false;
			}
			const body = res.request().postDataJSON() as {
				progress?: { ratio?: number; offset?: number };
			};
			return (
				typeof body?.progress?.ratio === "number" &&
				Math.abs(body.progress.ratio - expectedRatio) < 1e-5 &&
				typeof body.progress.offset === "number"
			);
		});
		for (let i = 0; i < 60; i += 1) {
			const { current } = parse(await count.textContent());
			if (current === targetPage) break;
			await page.keyboard.press(current < targetPage ? "ArrowRight" : "ArrowLeft");
		}
		await expect(count).toHaveText(`${targetPage} / ${total}`);
		await waitForPage(page, targetPage - 1);
		const range = await visibleRange(page);
		const res = await saved;
		expect(res.ok()).toBe(true);
		const { progress } = res.request().postDataJSON() as { progress: { offset: number } };
		return { total, range, savedOffset: progress.offset };
	};

	const openContinueInFreshContext = async (
		width: number,
		height: number,
		resizeTo?: { width: number; height: number },
	) => {
		const ctx = await browser.newContext({
			viewport: { width, height },
			reducedMotion: "reduce",
		});
		try {
			const page = await ctx.newPage();
			await signIn(page);
			await expect(page.locator(".continue-title")).toContainText("冬の手紙");
			await page.locator(".continue").click();
			await page.waitForURL("**/read/**");
			await expect(page.locator('[data-reader][data-state="ready"]')).toBeVisible();
			const current = await settledReaderPage(page);
			const countText = (await page.locator("[data-reader-count]").textContent()) ?? "";
			const total = Number(countText.split(" / ")[1]);
			const range = await visibleRange(page);
			const restoredOffset = await page
				.locator("[data-reader]")
				.getAttribute("data-initial-offset");
			let resized: Awaited<ReturnType<typeof visibleRange>> | null = null;
			if (resizeTo) {
				await page.setViewportSize(resizeTo);
				await expect(page.locator("[data-reader-count]")).not.toHaveText(countText);
				await settledReaderPage(page);
				resized = await visibleRange(page);
			}
			return { current, total, range, resized, restoredOffset };
		} finally {
			await ctx.close();
		}
	};

	const phone = await browser.newContext({
		viewport: { width: 390, height: 844 },
		reducedMotion: "reduce",
	});
	const desktop = await browser.newContext({
		viewport: { width: 1280, height: 800 },
		reducedMotion: "reduce",
	});
	try {
		const phonePage = await phone.newPage();
		await signIn(phonePage);
		const addBook = phonePage.locator("[data-open-add]");
		if (await addBook.isVisible()) await addBook.click();
		await pasteBook(phonePage, longJa);
		await expect(phonePage.locator('[data-reader][data-state="ready"]')).toBeVisible();
		await phonePage.locator(".reader-publish").click();
		await phonePage.waitForURL(
			(u) => u.pathname.startsWith("/read/") && !u.searchParams.has("_preview"),
		);
		await expect(phonePage.locator('[data-reader][data-state="ready"]')).toBeVisible();
		const bookUrl = phonePage.url();

		for (const target of [11, 18, 28]) {
			const phoneState = await turnAndSave(phonePage, target);
			expect(phoneState.total).toBeGreaterThanOrEqual(28);
			const resumed = await openContinueInFreshContext(1280, 800, { width: 390, height: 844 });
			expect(
				resumed.range.firstVisible,
				`phone page ${target}: first offset ${phoneState.range.firstOffset}, saved ${phoneState.savedOffset}, restored ${resumed.restoredOffset}, desktop starts at ${resumed.range.firstOffset}`,
			).toBeLessThanOrEqual(phoneState.range.firstVisible);
			expect(resumed.range.lastVisible).toBeGreaterThanOrEqual(phoneState.range.firstVisible);
			expect(resumed.resized!.firstVisible).toBeLessThanOrEqual(phoneState.range.firstVisible);
			expect(resumed.resized!.lastVisible).toBeGreaterThanOrEqual(phoneState.range.firstVisible);
		}

		const desktopPage = await desktop.newPage();
		await signIn(desktopPage);
		await desktopPage.goto(bookUrl);
		await expect(desktopPage.locator('[data-reader][data-state="ready"]')).toBeVisible();

		const spread5 = await turnAndSave(desktopPage, 5);
		const resumedOnPhone = await openContinueInFreshContext(390, 844);
		expect(resumedOnPhone.range.firstVisible).toBeLessThanOrEqual(spread5.range.firstVisible);
		expect(resumedOnPhone.range.lastVisible).toBeGreaterThanOrEqual(spread5.range.firstVisible);

		const spread8 = await turnAndSave(desktopPage, 8);
		const sameSizeResume = await openContinueInFreshContext(1280, 800);
		expect(sameSizeResume.current).toBe(8);
		expect(sameSizeResume.total).toBe(spread8.total);
		expect(sameSizeResume.range.firstVisible).toBe(spread8.range.firstVisible);
		expect(sameSizeResume.range.opening).toBe(spread8.range.opening);
	} finally {
		await phone.close();
		await desktop.close();
	}
});
