import { beforeEach, describe, expect, it, vi } from "vitest";

const getEmDashCollection = vi.hoisted(() => vi.fn());
vi.mock("emdash", () => ({ getEmDashCollection }));

const { listShelfBooks } = await import("../../src/lib/server/books.js");

const config = { collection: "books", fields: { title: "title", content: "content" } };
const writer = { id: "u1", role: 30 };
const book = (id: string, status: string) => ({
	id,
	data: { id, slug: id, title: id, status, authorId: "u1" },
});

describe("listing the shelf", () => {
	beforeEach(() => getEmDashCollection.mockReset());

	it("reports a failed published query instead of an empty shelf", async () => {
		getEmDashCollection
			.mockResolvedValueOnce({ entries: [], error: new Error("db down") })
			.mockResolvedValueOnce({ entries: [book("d1", "draft")] });
		const result = await listShelfBooks(config, writer);
		expect(result.error).toBeInstanceOf(Error);
		expect(result.drafts.map((b) => b.id)).toEqual(["d1"]);
	});

	it("reports a failed drafts query while keeping published books", async () => {
		getEmDashCollection
			.mockResolvedValueOnce({ entries: [book("p1", "published")] })
			.mockResolvedValueOnce({ entries: [], error: new Error("db down") });
		const result = await listShelfBooks(config, writer);
		expect(result.error).toBeInstanceOf(Error);
		expect(result.books.map((b) => b.id)).toEqual(["p1"]);
	});

	it("reports no error for a shelf that is really empty", async () => {
		getEmDashCollection.mockResolvedValue({ entries: [] });
		const result = await listShelfBooks(config, writer);
		expect(result.error).toBeUndefined();
		expect(result.books).toEqual([]);
		expect(result.drafts).toEqual([]);
	});
});
