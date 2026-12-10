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

test.describe.configure({ mode: "serial" });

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

	const guest = await browser.newContext();
	try {
		const guestPage = await guest.newPage();
		await guestPage.goto("/");
		await expect(guestPage.locator(".shelf-book-link")).toHaveCount(1);
		await expect(guestPage.locator("[data-open-add]")).toHaveCount(0);
		await guestPage.locator(".shelf-book-link").click();
		await guestPage.waitForURL(`**/read/${slug}/`);
		await expect(guestPage.locator('[data-reader][data-state="ready"]')).toBeVisible();
		await expect(guestPage.locator(".reader-edit")).toHaveCount(0);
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

test("a writer publishes a draft from the shelf menu", async ({ page }) => {
	await signIn(page);
	await expect(page.locator("[data-draft-id]")).toHaveCount(1);
	await page.locator("[data-draft-id] ~ .shelf-book-meta .shelf-more").click();
	await page.getByRole("button", { name: "Publish to the shelf" }).click();
	await page.waitForLoadState("load");
	await expect(page.locator("[data-draft-id]")).toHaveCount(0);
	await expect(page.locator(".shelf-count").first()).toContainText("2 books");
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
			guestPage.getByText("ここに並ぶ本は、だれでもサインインせずに一ページずつめくって読めます。"),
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
