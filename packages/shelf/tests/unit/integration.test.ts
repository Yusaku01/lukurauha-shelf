import { describe, expect, it } from "vitest";

import lukurauhaShelf, { libraryPlugin, normalizeOptions } from "../../src/index.js";

describe("normalizeOptions", () => {
	it("enables root CMS pages and 404 by default", () => {
		const cfg = normalizeOptions();
		expect(cfg.basePath).toBe("");
		expect(cfg.cmsPages).toBe(true);
		expect(cfg.disable404Route).toBe(false);
		expect(cfg.links).toEqual({ about: "/about", privacy: "/privacy" });
		expect(cfg.fonts).toBe(true);
	});

	it("disables root CMS pages and 404 by default when mounted at a subpath", () => {
		const cfg = normalizeOptions({ basePath: "/shelf/" });
		expect(cfg.basePath).toBe("/shelf");
		expect(cfg.cmsPages).toBe(false);
		expect(cfg.disable404Route).toBe(true);
		expect(cfg.links).toEqual({ about: false, privacy: false });
	});

	it("exposes integration metadata and native EmDash plugin descriptor", () => {
		const integration = lukurauhaShelf();
		expect(integration.name).toBe("@lukurauha/shelf");
		expect(libraryPlugin()).toEqual({
			id: "lukurauha-library",
			version: "0.1.0",
			format: "native",
			entrypoint: "@lukurauha/shelf/plugin",
			options: {},
		});
	});
});
