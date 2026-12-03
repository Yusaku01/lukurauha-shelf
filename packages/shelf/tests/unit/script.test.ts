import { describe, expect, it } from "vitest";

import { contentScript, textScript } from "../../src/lib/book/script.js";

const block = (text: string) => ({
	_type: "block" as const,
	_key: "k",
	style: "normal" as const,
	markDefs: [],
	children: [{ _type: "span" as const, _key: "s", text, marks: [] }],
});

describe("textScript", () => {
	it("treats languages written with spaces as alphabetic", () => {
		expect(textScript("Longtemps, je me suis couché de bonne heure.")).toBe("alphabetic");
		expect(textScript("Все счастливые семьи похожи друг на друга")).toBe("alphabetic");
		expect(textScript("")).toBe("alphabetic");
	});

	it("recognizes Japanese, even mixed with Latin words", () => {
		expect(textScript("雪がすっかり凍って大理石よりも堅くなり")).toBe("cjk");
		expect(textScript("この本は EmDash のエントリーとして管理します")).toBe("cjk");
	});

	it("stays alphabetic when Japanese is only quoted", () => {
		expect(textScript("The story opens with the word 雪 and a long winter evening.")).toBe(
			"alphabetic",
		);
	});
});

describe("contentScript", () => {
	it("looks at the text of the blocks and ignores blocks without any", () => {
		expect(contentScript([])).toBe("alphabetic");
		expect(contentScript([{ _type: "image", _key: "i" }, block("雪渡り")])).toBe("cjk");
		expect(contentScript([block("Alice was beginning to get very tired")])).toBe("alphabetic");
	});
});
