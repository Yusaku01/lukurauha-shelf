import { expect, test } from "@playwright/test";

const LONG_BOOK = [
	"# テストの本",
	"",
	...Array.from(
		{ length: 45 },
		(_, i) =>
			`第${i + 1}段落。静かな夜の読書では、長い文章を落ち着いて一ページずつめくりながら読み進めることができます。`,
	),
].join("\n\n");

test("signs in, pastes a book straight to page one, turns pages, and returns to SSR shelf", async ({
	page,
}) => {
	await page.goto("/");
	await expect(page.getByRole("link", { name: "サインインして本棚を開く" })).toBeVisible();
	await expect(page.locator("[data-open-add]")).toHaveCount(0);

	await page.goto("/_emdash/api/setup/dev-bypass?redirect=/");
	await page.waitForURL((u) => u.pathname === "/");
	await expect(page.locator("[data-receive]")).toBeVisible();

	await page.locator("summary", { hasText: "貼り付けて読む" }).click();
	await page.locator("[data-receive-text]").fill(LONG_BOOK);
	await page.locator("[data-receive-paste]").click();

	await page.waitForURL("**/read/?book=*");
	await expect(page.locator('[data-reader][data-state="ready"]')).toBeVisible();
	await expect(page.locator("[data-reader-track]")).toContainText("テストの本");

	const countText = await page.locator("[data-reader-count]").textContent();
	expect(countText).toMatch(/^1 \/ ([2-9]|\d{2,})$/);

	const progressPromise = page.waitForResponse(
		(res) =>
			res.url().includes("/_emdash/api/plugins/lukurauha-library/progress") &&
			res.request().method() === "POST",
	);
	await page.keyboard.press("ArrowRight");
	await expect(page.locator("[data-reader-count]")).toContainText("2 /");
	await progressPromise;

	await page.locator(".reader-back").click();
	await page.waitForURL((u) => u.pathname === "/");
	await expect(page.locator(".continue-title")).toContainText("テストの本");
	await expect(page.locator(".shelf-count")).toContainText("1冊");
});

test("persists reader display preferences and clears server shelf from settings", async ({
	page,
}) => {
	await page.goto("/_emdash/api/setup/dev-bypass?redirect=/");
	await page.waitForURL((u) => u.pathname === "/");

	const bookLink = page.locator(".continue");
	if ((await bookLink.count()) === 0) {
		await page.locator("summary", { hasText: "貼り付けて読む" }).click();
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
	await expect(page.locator(".row-title")).toContainText("のアカウント");
	page.once("dialog", (dialog) => dialog.accept());
	await page.locator("summary", { hasText: "サーバーに預けた本を消す" }).click();
	const clearPromise = page.waitForResponse(
		(res) =>
			res.url().includes("/_emdash/api/plugins/lukurauha-library/clear") &&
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
