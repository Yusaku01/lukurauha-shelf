import { describe, expect, it } from "vitest";

import {
	PREVIEW_BLOCK_COUNT,
	SAMPLE_BOOK_ID,
	YUKIWATARI,
} from "../../src/lib/sample/yukiwatari.js";

describe("bundled Yukiwatari sample", () => {
	it("contains the full story with metadata and Aozora Bunko colophon", () => {
		expect(YUKIWATARI.id).toBe(SAMPLE_BOOK_ID);
		expect(YUKIWATARI.title).toBe("雪渡り");
		expect(YUKIWATARI.author).toBe("宮沢賢治");
		expect(YUKIWATARI.lang).toBe("ja");
		expect(YUKIWATARI.blocks.length).toBeGreaterThan(100);

		const headings = YUKIWATARI.blocks.filter((b) => b.kind === "heading");
		expect(headings).toHaveLength(2);
		expect(headings[0]?.html).toContain("その一");
		expect(headings[1]?.html).toContain("その二");

		const verses = YUKIWATARI.blocks.filter((b) => b.kind === "verse");
		expect(verses).toHaveLength(7);
		expect(verses.some((v) => v.stanzas.some((s) => s.some((l) => l.tail)))).toBe(true);

		const preview = YUKIWATARI.blocks.slice(0, PREVIEW_BLOCK_COUNT);
		expect(preview).toHaveLength(PREVIEW_BLOCK_COUNT);
		expect(preview[0]?.kind).toBe("heading");

		expect(YUKIWATARI.colophon.cardUrl).toBe(
			"https://www.aozora.gr.jp/cards/000081/card45679.html",
		);
		expect(YUKIWATARI.colophon.workLabel).toBe("青空文庫「雪渡り」");
		expect(YUKIWATARI.colophon.details).toContain("注文の多い料理店");
		expect(YUKIWATARI.colophon.details).toContain("新潮文庫");
		expect(YUKIWATARI.colophon.details).toContain("土屋隆");
		expect(YUKIWATARI.colophon.details).toContain("田中敬三");
	});

	it("cleans XHTML artifacts and normalizes ruby markup", () => {
		const htmlStrings = YUKIWATARI.blocks.flatMap((b) =>
			b.kind === "verse" ? b.stanzas.flatMap((s) => s.map((l) => l.html)) : [b.html],
		);
		expect(htmlStrings.some((h) => h.includes("<ruby>"))).toBe(true);
		for (const html of htmlStrings) {
			expect(html).not.toContain("<rb>");
			expect(html).not.toContain("</rb>");
			expect(html).not.toContain("<br");
			expect(html).not.toContain("</div>");
		}
	});
});
