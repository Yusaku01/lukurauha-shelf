import node from "@astrojs/node";
import react from "@astrojs/react";
import lukurauhaShelf, { libraryPlugin } from "@lukurauha/shelf";
import { defineConfig } from "astro/config";
import emdash, { local } from "emdash/astro";
import { sqlite } from "emdash/db";

export default defineConfig({
	output: "server",
	adapter: node({ mode: "standalone" }),
	trailingSlash: "ignore",
	integrations: [
		react(),
		emdash({
			database: sqlite({ url: process.env.SHELF_DB_URL ?? "file:./data.db" }),
			storage: local({
				directory: "./uploads",
				baseUrl: "/_emdash/api/media/file",
			}),
			plugins: [libraryPlugin()],
			toolbar: false,
		}),
		lukurauhaShelf(),
	],
	devToolbar: { enabled: false },
});
