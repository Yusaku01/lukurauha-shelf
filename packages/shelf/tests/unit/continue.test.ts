import { describe, expect, it } from "vitest";

import type { ReadingRecord } from "../../src/lib/book/types.js";
import { pickContinue } from "../../src/lib/ui/continue.js";

const opened = (id: string, ratio: number | null) => ({
	record: {
		id,
		progress: ratio == null ? null : { ratio, updatedAt: "2026-12-10T00:00:00.000Z" },
		openedAt: "2026-12-10T00:00:00.000Z",
	} satisfies ReadingRecord,
});

describe("continue card", () => {
	it("prefers the most recent book in progress", () => {
		const books = [opened("finished", 1), opened("unstarted", 0), opened("middle", 0.4)];
		expect(pickContinue(books)?.record.id).toBe("middle");
	});

	it("falls back to an opened but unstarted book, skipping finished ones", () => {
		const books = [opened("finished", 1), opened("unstarted", null)];
		expect(pickContinue(books)?.record.id).toBe("unstarted");
	});

	it("offers nothing when every opened book is finished", () => {
		expect(pickContinue([opened("finished", 1), opened("also-finished", 1)])).toBeUndefined();
	});
});
