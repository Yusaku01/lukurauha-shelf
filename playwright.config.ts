import { defineConfig } from "@playwright/test";

export default defineConfig({
	testDir: "./e2e",
	workers: 1,
	forbidOnly: !!process.env.CI,
	retries: process.env.CI ? 1 : 0,
	reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
	timeout: 60_000,
	use: {
		baseURL: "http://127.0.0.1:4322",
	},
	webServer: {
		command:
			"rm -f demos/shelf/e2e-test.db* && SHELF_DB_URL=file:./e2e-test.db pnpm --filter @lukurauha/shelf-demo dev --ignore-lock --host 127.0.0.1 --port 4322",
		url: "http://127.0.0.1:4322",
		reuseExistingServer: false,
		timeout: 120_000,
	},
});
