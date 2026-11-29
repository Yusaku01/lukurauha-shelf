import { beforeEach, describe, expect, it } from "vitest";

import { createPlugin, MAX_BOOKS_PER_USER, MAX_SOURCE_BYTES } from "../../src/plugin.js";

interface StoredRow<T> {
	key: string;
	data: T;
	createdAt: string;
	updatedAt: string;
}

function memoryCollection<T extends Record<string, unknown>>() {
	const map = new Map<string, StoredRow<T>>();
	return {
		async get(key: string) {
			return map.get(key)?.data ?? null;
		},
		async put(key: string, data: T) {
			const now = new Date().toISOString();
			const prev = map.get(key);
			map.set(key, { key, data, createdAt: prev?.createdAt ?? now, updatedAt: now });
		},
		async delete(key: string) {
			map.delete(key);
		},
		async count(where?: Record<string, unknown>) {
			let n = 0;
			for (const row of map.values()) {
				if (matches(row.data, where)) n++;
			}
			return n;
		},
		async query(options?: { where?: Record<string, unknown>; limit?: number; cursor?: string }) {
			const filtered = [...map.values()].filter((r) => matches(r.data, options?.where));
			const start = options?.cursor ? Number(options.cursor) : 0;
			const limit = options?.limit ?? 100;
			const slice = filtered.slice(start, start + limit);
			const next = start + slice.length;
			return {
				items: slice,
				hasMore: next < filtered.length,
				cursor: next < filtered.length ? String(next) : undefined,
			};
		},
	};
}

function matches(data: Record<string, unknown>, where?: Record<string, unknown>) {
	if (!where) return true;
	return Object.entries(where).every(([k, v]) => data[k] === v);
}

describe("lukurauha-library plugin", () => {
	let plugin: ReturnType<typeof createPlugin>;
	let storage: {
		books: ReturnType<typeof memoryCollection>;
		bodies: ReturnType<typeof memoryCollection>;
	};

	const userA = { id: "user_a", name: "Reader A", email: "a@example.com", role: "subscriber" };
	const userB = { id: "user_b", name: "Reader B", email: "b@example.com", role: "subscriber" };

	async function callRoute(
		name: keyof typeof plugin.routes,
		user: typeof userA | null,
		input: unknown = {},
	) {
		const route = plugin.routes[name] as unknown as {
			handler: (ctx: Record<string, unknown>) => Promise<Record<string, unknown>>;
		};
		return route.handler({
			user,
			input,
			storage,
		});
	}

	beforeEach(() => {
		plugin = createPlugin();
		storage = {
			books: memoryCollection(),
			bodies: memoryCollection(),
		};
	});

	it("creates, lists, renders sanitized HTML, and isolates users", async () => {
		const created = (await callRoute("create", userA, {
			format: "markdown",
			source: "# 最初の本\n\n本文 <script>alert(1)</script>",
		})) as { ok: boolean; book: { id: string; title: string } };

		expect(created.ok).toBe(true);
		expect(created.book.title).toBe("最初の本");

		const listA = (await callRoute("list", userA)) as { ok: boolean; items: Array<{ id: string }> };
		const listB = (await callRoute("list", userB)) as { ok: boolean; items: Array<{ id: string }> };
		expect(listA.items).toHaveLength(1);
		expect(listB.items).toHaveLength(0);

		const getA = (await callRoute("get", userA, { id: created.book.id })) as {
			ok: boolean;
			book: { html: string };
		};
		expect(getA.ok).toBe(true);
		expect(getA.book.html).toContain("<h1>最初の本</h1>");
		expect(getA.book.html).not.toContain("script");

		const getB = (await callRoute("get", userB, { id: created.book.id })) as {
			ok: boolean;
			error: { code: string };
		};
		expect(getB.ok).toBe(false);
		expect(getB.error.code).toBe("NOT_FOUND");
	});

	it("merges reading progress by newest timestamp and enforces size/book limits", async () => {
		const created = (await callRoute("create", userA, {
			format: "text",
			source: "段落",
			filename: "note.txt",
		})) as { ok: boolean; book: { id: string } };

		await callRoute("progress", userA, {
			id: created.book.id,
			progress: { ratio: 0.7, updatedAt: "2026-11-29T10:00:00.000Z" },
		});
		const olderIgnored = (await callRoute("progress", userA, {
			id: created.book.id,
			progress: { ratio: 0.2, updatedAt: "2026-11-29T09:00:00.000Z" },
		})) as { ok: boolean; progress: { ratio: number } };
		expect(olderIgnored.progress.ratio).toBe(0.7);

		const tooLarge = (await callRoute("create", userA, {
			format: "text",
			source: "a".repeat(MAX_SOURCE_BYTES + 1),
		})) as { ok: boolean; error: { code: string } };
		expect(tooLarge.ok).toBe(false);
		expect(tooLarge.error.code).toBe("TOO_LARGE");

		const empty = (await callRoute("create", userA, {
			format: "text",
			source: "   ",
		})) as { ok: boolean; error: { code: string } };
		expect(empty.ok).toBe(false);
		expect(empty.error.code).toBe("EMPTY_SOURCE");

		for (let i = 1; i < MAX_BOOKS_PER_USER; i++) {
			await storage.books.put(`user_a:extra_${i}`, {
				userId: "user_a",
				bookId: `extra_${i}`,
				title: `Book ${i}`,
				format: "text",
				bytes: 10,
				createdAt: "2026-11-29T00:00:00.000Z",
				updatedAt: "2026-11-29T00:00:00.000Z",
				openedAt: null,
				progress: null,
			});
		}
		const overLimit = (await callRoute("create", userA, {
			format: "text",
			source: "501st",
		})) as { ok: boolean; error: { code: string } };
		expect(overLimit.ok).toBe(false);
		expect(overLimit.error.code).toBe("LIMIT_REACHED");
	});

	it("removes single books and clears all books for a user", async () => {
		const b1 = (await callRoute("create", userA, { format: "text", source: "one" })) as {
			book: { id: string };
		};
		await callRoute("create", userA, { format: "text", source: "two" });
		await callRoute("create", userB, { format: "text", source: "other user" });

		await callRoute("remove", userA, { id: b1.book.id });
		const afterRemove = (await callRoute("list", userA)) as { items: unknown[] };
		expect(afterRemove.items).toHaveLength(1);

		const cleared = (await callRoute("clear", userA)) as { ok: boolean; deleted: number };
		expect(cleared.deleted).toBe(1);

		const listA = (await callRoute("list", userA)) as { items: unknown[] };
		const listB = (await callRoute("list", userB)) as { items: unknown[] };
		expect(listA.items).toHaveLength(0);
		expect(listB.items).toHaveLength(1);
	});
});
