import { describe, expect, it } from "vitest";

import { toPortableText } from "../../src/lib/book/to-portable-text.js";

const styles = (source: string) => toPortableText(source, "text").map((b) => b.style);

describe("toPortableText for plain text", () => {
	it("sets a short first line as the book heading", () => {
		expect(
			styles("雨上がりの喫茶店\n\n午後の通り雨がやんだあと。\n\n窓際の席に座りました。"),
		).toEqual(["h1", "normal", "normal"]);
	});

	it("keeps an opening sentence as a paragraph", () => {
		expect(
			styles("午後の通り雨がやんだあと、喫茶店へ入りました。\n\n窓際の席に座りました。"),
		).toEqual(["normal", "normal"]);
	});

	it("keeps a single paragraph as body text", () => {
		expect(styles("短いメモ")).toEqual(["normal"]);
	});

	it("keeps a multi-line first paragraph as body text", () => {
		expect(styles("一行目\n二行目\n\n次の段落")).toEqual(["normal", "normal"]);
	});
});
