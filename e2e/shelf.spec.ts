import { expect, test } from "@playwright/test";

const LONG_BOOK = [
	"# Test Book",
	"",
	...Array.from(
		{ length: 45 },
		(_, i) =>
			`Paragraph ${i + 1}. On a quiet evening, a long piece of writing reads comfortably one page at a time without endless scrolling.`,
	),
].join("\n\n");

test("defaults to English across signed-out home, empty shelf, reading, and SSR shelf", async ({
	page,
}) => {
	await page.goto("/");
	await expect(page.locator("html")).toHaveAttribute("lang", "en");
	await expect(page.getByRole("heading", { name: "Turn long texts into page one." })).toBeVisible();
	await expect(page.getByRole("link", { name: "Sign in to open your shelf" })).toBeVisible();
	await expect(page.locator("[data-sample-track]")).toContainText("Quiet time to read");
	await expect(page.locator("[data-open-add]")).toHaveCount(0);

	await page.goto("/_emdash/api/setup/dev-bypass?redirect=/");
	await page.waitForURL((u) => u.pathname === "/");
	await expect(page.locator("html")).toHaveAttribute("lang", "en");
	await expect(page.getByRole("heading", { name: "Turn long texts into page one." })).toBeVisible();
	await expect(page.locator("[data-receive]")).toBeVisible();
	await expect(page.getByText("Choose a file to read")).toBeVisible();

	await page.locator("summary", { hasText: "Paste text to read" }).click();
	await page.locator("[data-receive-text]").fill(LONG_BOOK);
	await page.locator("[data-receive-paste]").click();

	await page.waitForURL("**/read/?book=*");
	await expect(page.locator("html")).toHaveAttribute("lang", "en");
	await expect(page.locator('[data-reader][data-state="ready"]')).toBeVisible();
	await expect(page.locator("[data-reader-track]")).toContainText("Test Book");

	const countText = await page.locator("[data-reader-count]").textContent();
	expect(countText).toMatch(/^1 \/ ([2-9]|\d{2,})$/);

	const progressPromise = page.waitForResponse(
		(res) =>
			res.url().includes("/_emdash/api/plugins/lukurauha-shelf/progress") &&
			res.request().method() === "POST",
	);
	await page.keyboard.press("ArrowRight");
	await expect(page.locator("[data-reader-count]")).toContainText("2 /");
	await progressPromise;

	await page.locator(".reader-back").click();
	await page.waitForURL((u) => u.pathname === "/");
	await expect(page.locator(".continue-title")).toContainText("Test Book");
	await expect(page.locator(".shelf-count")).toContainText("1 book");
});

test("switches between English and Japanese across pages while preserving user book text", async ({
	page,
}) => {
	await page.goto("/_emdash/api/setup/dev-bypass?redirect=/");
	await page.waitForURL((u) => u.pathname === "/");

	if ((await page.locator(".continue").count()) === 0) {
		await page.locator("summary", { hasText: "Paste text to read" }).click();
		await page.locator("[data-receive-text]").fill(LONG_BOOK);
		await page.locator("[data-receive-paste]").click();
		await page.waitForURL("**/read/?book=*");
		await page.locator(".reader-back").click();
		await page.waitForURL((u) => u.pathname === "/");
	}

	await page.goto("/settings/");
	await expect(page.locator("html")).toHaveAttribute("lang", "en");
	await expect(page.getByRole("heading", { name: "Site theme" })).toBeVisible();
	await expect(page.getByText("Saved in this browser only, not in your account.")).toBeVisible();
	await expect(page.getByRole("heading", { name: "About and data handling" })).toBeVisible();

	await page.locator('input[name="locale"][value="ja"]').check();
	await page.waitForLoadState("networkidle");
	await expect(page.locator("html")).toHaveAttribute("lang", "ja");
	await expect(page.getByRole("heading", { name: "サイトのテーマ" })).toBeVisible();
	await expect(
		page.getByText("この設定はこのブラウザにだけ保存され、アカウントには保存されません。"),
	).toBeVisible();
	await expect(page.getByRole("heading", { name: "サイト紹介とデータの扱い" })).toBeVisible();

	await page.goto("/");
	await expect(page.locator("html")).toHaveAttribute("lang", "ja");
	await expect(page.locator(".continue-title")).toContainText("Test Book");
	await expect(page.locator(".shelf-count")).toContainText("1冊");

	await page.locator("[data-toggle-locale='en']").click();
	await page.waitForLoadState("networkidle");
	await expect(page.locator("html")).toHaveAttribute("lang", "en");
	await expect(page.locator(".shelf-count")).toContainText("1 book");
});

test("persists reader display preferences and clears server shelf from settings", async ({
	page,
}) => {
	await page.goto("/_emdash/api/setup/dev-bypass?redirect=/");
	await page.waitForURL((u) => u.pathname === "/");

	const bookLink = page.locator(".continue");
	if ((await bookLink.count()) === 0) {
		await page.locator("summary", { hasText: "Paste text to read" }).click();
		await page.locator("[data-receive-text]").fill(LONG_BOOK);
		await page.locator("[data-receive-paste]").click();
	} else {
		await bookLink.click();
	}

	await page.waitForURL("**/read/?book=*");
	await expect(page.locator('[data-reader][data-state="ready"]')).toBeVisible();

	await page.locator(".reader-tool").click();
	await page.locator('input[name="face"][value="mincho"]').check({ force: true });
	await page.locator('input[name="paper"][value="sepia"]').check({ force: true });
	await page.reload();
	await expect(page.locator('[data-reader][data-state="ready"]')).toBeVisible();
	await expect(page.locator("[data-reader]")).toHaveAttribute("data-face", "mincho");
	await expect(page.locator("[data-reader]")).toHaveAttribute("data-paper", "sepia");

	await page.goto("/settings/");
	await expect(page.locator(".row-title")).toContainText("account");
	page.once("dialog", (dialog) => dialog.accept());
	await page.locator("summary", { hasText: "Delete books stored on this server" }).click();
	const clearPromise = page.waitForResponse(
		(res) =>
			res.url().includes("/_emdash/api/plugins/lukurauha-shelf/clear") &&
			res.request().method() === "POST",
	);
	await page.locator("[data-delete-all]").click();
	await clearPromise;
	await expect(page.locator("[data-delete-all]")).toBeDisabled();

	await page.goto("/");
	await expect(page.locator("[data-receive]")).toBeVisible();
});

test("shares uploaded books immediately across isolated browser contexts via SSR", async ({
	browser,
}) => {
	const context1 = await browser.newContext();
	const context2 = await browser.newContext();
	try {
		const page1 = await context1.newPage();
		await page1.goto("/_emdash/api/setup/dev-bypass?redirect=/");
		await page1.waitForURL((u) => u.pathname === "/");

		await page1.locator("[data-receive-file]").setInputFiles({
			name: "shared-note.md",
			mimeType: "text/markdown",
			buffer: Buffer.from("# 共有の本\n\n別のブラウザでも同じ本棚が開きます。"),
		});
		await page1.waitForURL("**/read/?book=*");
		await expect(page1.locator("[data-reader-track]")).toContainText("共有の本");

		const page2 = await context2.newPage();
		await page2.goto("/_emdash/api/setup/dev-bypass?redirect=/");
		await page2.waitForURL((u) => u.pathname === "/");
		await expect(page2.locator(".continue-title")).toContainText("共有の本");

		await page2.locator(".continue").click();
		await page2.waitForURL("**/read/?book=*");
		await expect(page2.locator("[data-reader-track]")).toContainText(
			"別のブラウザでも同じ本棚が開きます。",
		);
	} finally {
		await context1.close();
		await context2.close();
	}
});
