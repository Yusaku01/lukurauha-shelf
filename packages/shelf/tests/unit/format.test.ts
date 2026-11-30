import { describe, expect, it } from "vitest";

import { coverFor } from "../../src/lib/book/cover.js";
import { LOCALE_COOKIE, parseShelfLocale, resolveShelfLocale } from "../../src/lib/i18n/locale.js";
import { progressLabel, relative } from "../../src/lib/ui/format.js";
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
	it("defaults to English labels for unread, partial, and finished books", () => {
		expect(progressLabel(null)).toBe("Unread");
		expect(progressLabel(0)).toBe("Unread");
		expect(progressLabel(0.345)).toBe("35%");
		expect(progressLabel(1)).toBe("Finished");
	});

	it("labels unread, partial, and finished books in Japanese", () => {
		expect(progressLabel(null, "ja")).toBe("未読");
		expect(progressLabel(0, "ja")).toBe("未読");
		expect(progressLabel(0.345, "ja")).toBe("35%");
		expect(progressLabel(1, "ja")).toBe("読了");
	});
});

describe("relative", () => {
	it("formats recent timestamps in English and Japanese", () => {
		const nowIso = new Date().toISOString();
		expect(relative(nowIso, "en")).toBe("just now");
		expect(relative(nowIso, "ja")).toBe("たった今");
	});
});

describe("locale", () => {
	it("parses supported locales and resolves cookies with English default", () => {
		expect(parseShelfLocale("en")).toBe("en");
		expect(parseShelfLocale("en-US")).toBe("en");
		expect(parseShelfLocale("ja")).toBe("ja");
		expect(parseShelfLocale("ja-JP")).toBe("ja");
		expect(parseShelfLocale("fr")).toBeNull();
		expect(parseShelfLocale(undefined)).toBeNull();

		const cookieJar = (val?: string) => ({
			get: (name: string) => (name === LOCALE_COOKIE && val ? { value: val } : undefined),
		});
		expect(resolveShelfLocale(cookieJar())).toBe("en");
		expect(resolveShelfLocale(cookieJar("ja"))).toBe("ja");
		expect(resolveShelfLocale(cookieJar("fr"), "en")).toBe("en");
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
