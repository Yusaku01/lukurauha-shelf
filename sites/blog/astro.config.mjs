import cloudflare from "@astrojs/cloudflare";
import react from "@astrojs/react";
import { d1, r2 } from "@emdash-cms/cloudflare";
import lukurauhaShelf, { shelfPlugin } from "@lukurauha/shelf";
import { defineConfig } from "astro/config";
import emdash from "emdash/astro";

export default defineConfig({
	site: "https://shelf.lukurauha.me",
	output: "server",
	adapter: cloudflare(),
	trailingSlash: "ignore",
	build: { assets: "blog/_astro" },
	i18n: {
		defaultLocale: "en",
		locales: ["en", "ja"],
		routing: { prefixDefaultLocale: false },
	},
	integrations: [
		react(),
		emdash({
			database: d1({ binding: "DB" }),
			storage: r2({ binding: "MEDIA" }),
			plugins: [shelfPlugin()],
			toolbar: false,
		}),
		lukurauhaShelf({ basePath: "/blog" }),
	],
	devToolbar: { enabled: false },
});
