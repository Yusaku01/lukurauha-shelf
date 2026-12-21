import { bindings, defineConfig, triggers } from "cf/config";

export default defineConfig({
	worker: {
		name: "lukurauha-shelf-blog",
		entrypoint: "./src/worker.ts",
		compatibilityDate: "2026-11-29",
		compatibilityFlags: ["nodejs_compat"],
		workersDev: false,
		previewUrls: false,
		triggers: [
			triggers.fetch({ pattern: "shelf.lukurauha.me/blog*", zone: "lukurauha.me" }),
			triggers.fetch({ pattern: "shelf.lukurauha.me/_emdash*", zone: "lukurauha.me" }),
			triggers.scheduled({ schedule: "* * * * *" }),
		],
		env: {
			DB: bindings.d1({ name: "lukurauha-shelf-blog" }),
			MEDIA: bindings.r2({ name: "lukurauha-shelf-blog-media" }),
		},
	},
});
