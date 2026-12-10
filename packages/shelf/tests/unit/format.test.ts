import { describe, expect, it } from "vitest";

import { coverFor, coverTitleSize } from "../../src/lib/book/cover.js";
import { LOCALE_COOKIE, parseShelfLocale, resolveShelfLocale } from "../../src/lib/i18n/locale.js";
import { bookTitle, progressLabel, relative } from "../../src/lib/ui/format.js";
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

describe("cover titles", () => {
	it("keep the standard size when every word fits", () => {
		expect(coverTitleSize("The Time Machine")).toBe(12.5);
		expect(coverTitleSize("Twenty Thousand Leagues Under the Sea")).toBe(10.4);
	});

	it("shrink so that long words stay in one piece", () => {
		expect(coverTitleSize("Metamorphosis")).toBeLessThan(12.5);
		expect(coverTitleSize("Anticonstitutionnellement")).toBe(6.5);
	});

	it("leave titles that can break between characters or at hyphens alone", () => {
		expect(coverTitleSize("注文の多い料理店と銀河鉄道の夜")).toBe(12.5);
		expect(coverTitleSize("Rendez-vous-là")).toBe(12.5);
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
	it("keeps the first and last pages of a long book between unread and finished", () => {
		expect(progressLabel(1 / 250)).toBe("1%");
		expect(progressLabel(0.004)).toBe("1%");
		expect(progressLabel(0.996)).toBe("99%");
		expect(progressLabel(249 / 250)).toBe("99%");
		expect(progressLabel(0.999999)).toBe("99%");
	});

	it("labels only exactly zero as unread and one or more as finished", () => {
		expect(progressLabel(undefined)).toBe("Unread");
		expect(progressLabel(Number.MIN_VALUE)).toBe("1%");
		expect(progressLabel(1.2)).toBe("Finished");
	});
});

describe("progressLabel in French", () => {
	it("labels unread, partial, and finished books", () => {
		expect(progressLabel(null, "fr")).toBe("Non lu");
		expect(progressLabel(0.345, "fr")).toBe("35\u00a0%");
		expect(progressLabel(1, "fr")).toBe("Terminé");
	});
});

describe("relative", () => {
	it("formats recent timestamps in every UI language", () => {
		const nowIso = new Date().toISOString();
		expect(relative(nowIso, "en")).toBe("just now");
		expect(relative(nowIso, "ja")).toBe("たった今");
		expect(relative(nowIso, "fr")).toBe("à l’instant");
	});
});

describe("locale", () => {
	it("parses supported locales and resolves cookies with English default", () => {
		expect(parseShelfLocale("en")).toBe("en");
		expect(parseShelfLocale("en-US")).toBe("en");
		expect(parseShelfLocale("ja")).toBe("ja");
		expect(parseShelfLocale("ja-JP")).toBe("ja");
		expect(parseShelfLocale("fr")).toBe("fr");
		expect(parseShelfLocale("fr-FR")).toBe("fr");
		expect(parseShelfLocale("de")).toBeNull();
		expect(parseShelfLocale("fro")).toBeNull();
		expect(parseShelfLocale(undefined)).toBeNull();

		const cookieJar = (val?: string) => ({
			get: (name: string) => (name === LOCALE_COOKIE && val ? { value: val } : undefined),
		});
		expect(resolveShelfLocale(cookieJar())).toBe("en");
		expect(resolveShelfLocale(cookieJar("ja"))).toBe("ja");
		expect(resolveShelfLocale(cookieJar("de"), "en")).toBe("en");
	});
});

describe("paths", () => {
	it("normalizes basePath and prefixes internal routes", () => {
		expect(normalizeBasePath()).toBe("");
		expect(normalizeBasePath("/")).toBe("");
		expect(normalizeBasePath("/shelf/")).toBe("/shelf");
		expect(shelfPath("/", "")).toBe("/");
		expect(shelfPath("/", "/shelf")).toBe("/shelf/");
		expect(shelfPath("/read/abc/", "/shelf")).toBe("/shelf/read/abc/");
		expect(loginUrl("/shelf/")).toBe("/_emdash/admin/login?redirect=%2Fshelf%2F");
	});
});

describe("book titles", () => {
	it("keep the stored title", () => {
		expect(bookTitle("The Time Machine", "ja")).toBe("The Time Machine");
	});

	it("name an untitled book in the reader's language", () => {
		expect(bookTitle("", "en")).toBe("Untitled");
		expect(bookTitle("", "ja")).toBe("無題");
		expect(bookTitle("", "fr")).toBe("Sans titre");
		expect(bookTitle("   ", "ja")).toBe("無題");
	});
});
