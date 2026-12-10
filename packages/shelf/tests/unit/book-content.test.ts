import { describe, expect, it } from "vitest";

import { bookContent, toShelfBook } from "../../src/lib/server/books.js";

const config = { collection: "books", fields: { title: "title", content: "content" } };

describe("bookContent", () => {
	it("drops edit metadata so the reader never renders the inline editor", () => {
		const blocks = [{ _type: "block", _key: "a", children: [] }];
		const edit = Symbol("edit");
		Object.defineProperty(blocks, edit, { value: { collection: "books" }, enumerable: false });
		const entry = { data: { content: blocks } } as unknown as Parameters<typeof bookContent>[0];
		const content = bookContent(entry, config);
		expect(content).toEqual(blocks);
		expect(Object.getOwnPropertySymbols(content)).toEqual([]);
	});
});

describe("toShelfBook", () => {
	it("keeps a missing title empty so each locale can name it", () => {
		const entry = { id: "e1", data: { title: "  " } } as unknown as Parameters<
			typeof toShelfBook
		>[0];
		expect(toShelfBook(entry, config).title).toBe("");
	});
});
