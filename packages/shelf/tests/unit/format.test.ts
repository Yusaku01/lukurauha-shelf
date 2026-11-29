import { describe, expect, it } from "vitest";

import { coverFor } from "../../src/lib/book/cover.js";
import { progressLabel } from "../../src/lib/ui/format.js";
import { loginUrl, normalizeBasePath, shelfPath } from "../../src/lib/ui/paths.js";

describe("covers", () => {
	it("are stable for the same id", () => {
		expect(coverFor("abc123")).toEqual(coverFor("abc123"));
	});

	it("spread similar ids across cloths", () => {
		const cloths = new Set(Array.from({ length: 64 }, (_, i) => coverFor(`book${i}`).cloth.bg));
		expect(cloths.size).toBeGreaterThanOrEqual(6);
	});
});

describe("progressLabel", () => {
	it("labels unread, partial and finished books", () => {
		expect(progressLabel(null)).toBe("未読");
		expect(progressLabel(0)).toBe("未読");
		expect(progressLabel(0.345)).toBe("35%");
		expect(progressLabel(1)).toBe("読了");
	});
});

describe("paths", () => {
	it("normalizes basePath and prefixes internal routes", () => {
		expect(normalizeBasePath()).toBe("");
		expect(normalizeBasePath("/")).toBe("");
		expect(normalizeBasePath("/shelf/")).toBe("/shelf");
		expect(shelfPath("/", "")).toBe("/");
		expect(shelfPath("/", "/shelf")).toBe("/shelf/");
		expect(shelfPath("/read/?book=abc", "/shelf")).toBe("/shelf/read/?book=abc");
		expect(loginUrl("/shelf/")).toBe("/_emdash/admin/login?redirect=%2Fshelf%2F");
	});
});
