import node from "@astrojs/node";
import react from "@astrojs/react";
import lukurauhaShelf, { shelfPlugin } from "@lukurauha/shelf";
import { defineConfig } from "astro/config";
import emdash, { local } from "emdash/astro";
import { sqlite } from "emdash/db";

const requestedLocale = process.env.SHELF_DEFAULT_LOCALE ?? "";

export default defineConfig({
	output: "server",
	adapter: node({ mode: "standalone" }),
	trailingSlash: "ignore",
	i18n: {
		defaultLocale: "en",
		locales: ["en", "ja", "fr"],
		routing: { prefixDefaultLocale: false },
	},
	integrations: [
		react(),
		emdash({
			database: sqlite({ url: process.env.SHELF_DB_URL ?? "file:./data.db" }),
			storage: local({
				directory: "./uploads",
				baseUrl: "/_emdash/api/media/file",
			}),
			plugins: [shelfPlugin()],
			toolbar: false,
		}),
		lukurauhaShelf({
			defaultLocale: ["ja", "fr"].includes(requestedLocale) ? requestedLocale : "en",
		}),
	],
	vite: {
		optimizeDeps: {
			include: [
				"@emdash-cms/admin/internal/app",
				"emdash/client",
				"@lukurauha/shelf > marked",
				"@lukurauha/shelf > motion",
			],
		},
	},
	devToolbar: { enabled: false },
});
