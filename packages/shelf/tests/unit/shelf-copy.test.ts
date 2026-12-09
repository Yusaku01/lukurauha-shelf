import { describe, expect, it } from "vitest";

import { getMessages } from "../../src/lib/i18n/messages.js";
import { resolveShelfCopy, shelfCopySettingsSchema } from "../../src/lib/shelf-copy.js";

const ja = getMessages("ja").home;

describe("shelf copy settings", () => {
	it("keep the built-in heading, introduction, and count when nothing is set", () => {
		const copy = resolveShelfCopy({}, "ja", ja);
		expect(copy.showHeader).toBe(true);
		expect(copy.showCount).toBe(true);
		expect(copy.shelfHeading).toBe(ja.shelfHeading);
		expect(copy.guestLede).toBe(ja.guestLede);
		expect(copy.bookCount(3)).toBe(ja.bookCount(3));
	});

	it("use the text set for the reader's language only", () => {
		const settings = {
			shelfHeadingJa: "ブログ",
			shelfHeadingEn: "Blog",
			bookCountJa: "{count}記事",
		};
		expect(resolveShelfCopy(settings, "ja", ja).shelfHeading).toBe("ブログ");
		expect(resolveShelfCopy(settings, "ja", ja).bookCount(12)).toBe("12記事");
		const fr = getMessages("fr").home;
		expect(resolveShelfCopy(settings, "fr", fr).shelfHeading).toBe(fr.shelfHeading);
	});

	it("treat blank text as unset", () => {
		const copy = resolveShelfCopy({ shelfHeadingJa: "   ", guestLedeJa: "" }, "ja", ja);
		expect(copy.shelfHeading).toBe(ja.shelfHeading);
		expect(copy.guestLede).toBe(ja.guestLede);
	});

	it("offer a field for every text in every language plus the two switches", () => {
		const schema = shelfCopySettingsSchema();
		expect(schema.showShelfHeader).toMatchObject({ type: "boolean", default: true });
		expect(schema.showBookCount).toMatchObject({ type: "boolean", default: true });
		for (const key of ["shelfHeadingFr", "guestLedeEn", "bookCountJa"]) {
			expect(schema[key]).toMatchObject({ type: "string" });
		}
	});
});
