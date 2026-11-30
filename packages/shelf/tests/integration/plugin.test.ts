import { beforeEach, describe, expect, it, vi } from "vitest";

import { ADMIN_PAGE_SIZE } from "../../src/admin-page.js";
import { createPlugin, MAX_BOOKS_PER_USER, MAX_SOURCE_BYTES } from "../../src/plugin.js";

interface StoredRow<T> {
	key: string;
	data: T;
	createdAt: string;
	updatedAt: string;
	revision: string;
}

function memoryCollection<T extends Record<string, unknown>>() {
	const map = new Map<string, StoredRow<T>>();
	let revision = 0;
	return {
		async get(key: string) {
			return map.get(key)?.data ?? null;
		},
		async put(key: string, data: T) {
			const now = new Date().toISOString();
			const prev = map.get(key);
			map.set(key, {
				key,
				data,
				createdAt: prev?.createdAt ?? now,
				updatedAt: now,
				revision: String(++revision),
			});
		},
		async getVersioned(key: string) {
			const row = map.get(key);
			return row ? { value: row.data, revision: row.revision } : null;
		},
		async compareAndSet(key: string, expectedRevision: string, data: T) {
			if (map.get(key)?.revision !== expectedRevision) return { applied: false };
			await this.put(key, data);
			return { applied: true };
		},
		async updateIf(key: string, args: { where: Record<string, unknown>; set: Partial<T> }) {
			const row = map.get(key);
			if (!row || !matches(row.data, args.where)) return { applied: false };
			const data = { ...row.data, ...args.set };
			await this.put(key, data);
			return { applied: true, data };
		},
		async delete(key: string) {
			map.delete(key);
		},
		async deleteMany(keys: string[]) {
			let removed = 0;
			for (const key of keys) {
				if (map.delete(key)) removed++;
			}
			return removed;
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

describe("lukurauha-shelf plugin", () => {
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

	it("admin Bookshelf page lists, adds, and deletes only the signed-in user's books", async () => {
		await callRoute("create", userB, { format: "text", source: "Bの本", title: "B の本" });
		type Page = {
			toast?: { type: string };
			blocks: Array<{ type: string; rows?: Array<{ title: string; actions: { value: string } }> }>;
		};
		const rows = (page: Page) => page.blocks.find((b) => b.type === "table")?.rows ?? [];

		const empty = (await callRoute("admin", userA, { type: "page_load", page: "/books" })) as Page;
		expect(rows(empty)).toHaveLength(0);

		const added = (await callRoute("admin", userA, {
			type: "form_submit",
			action_id: "add",
			values: { title: "管理画面の本", format: "markdown", source: "# 管理画面の本\n\n本文" },
		})) as Page;
		expect(added.toast?.type).toBe("success");
		expect(rows(added).map((r) => r.title)).toEqual(["管理画面の本"]);

		const refused = (await callRoute("admin", userA, {
			type: "form_submit",
			action_id: "add",
			values: { format: "text", source: "   " },
		})) as Page;
		expect(refused.toast?.type).toBe("error");

		const id = rows(added)[0].actions.value;
		const afterDelete = (await callRoute("admin", userA, {
			type: "block_action",
			action_id: "delete",
			value: id,
		})) as Page;
		expect(rows(afterDelete)).toHaveLength(0);
		expect((await callRoute("list", userB)) as { items: unknown[] }).toMatchObject({
			items: [{ title: "B の本" }],
		});
	});

	it("reads a book without marking it opened until the open route is called", async () => {
		const { book } = (await callRoute("create", userA, { format: "text", source: "本文" })) as {
			book: { id: string; openedAt: string | null };
		};
		const before = (await callRoute("get", userA, { id: book.id })) as {
			book: { openedAt: string | null };
		};
		expect(before.book.openedAt).toBe(book.openedAt);

		await new Promise((r) => setTimeout(r, 5));
		expect(await callRoute("open", userA, { id: book.id })).toMatchObject({ ok: true });
		const after = (await callRoute("get", userA, { id: book.id })) as {
			book: { openedAt: string | null };
		};
		expect(after.book.openedAt).not.toBe(book.openedAt);
		expect(await callRoute("open", userB, { id: book.id })).toMatchObject({
			ok: false,
			error: { code: "NOT_FOUND" },
		});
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

	it("batches clear deletions with deleteMany across multiple rounds", async () => {
		for (let i = 0; i < 125; i++) {
			const k = `user_a:batch_${i}`;
			await storage.bodies.put(k, { userId: "user_a", source: `Book ${i}` });
			await storage.books.put(k, {
				userId: "user_a",
				bookId: `batch_${i}`,
				title: `Book ${i}`,
				format: "text",
				bytes: 10,
				createdAt: "2026-11-29T00:00:00.000Z",
				updatedAt: "2026-11-29T00:00:00.000Z",
				openedAt: null,
				progress: null,
			});
		}
		const deleteSpy = vi.spyOn(storage.books, "delete");
		const deleteManyBooks = vi.spyOn(storage.books, "deleteMany");
		const deleteManyBodies = vi.spyOn(storage.bodies, "deleteMany");

		const cleared = (await callRoute("clear", userA)) as { ok: boolean; deleted: number };
		expect(cleared).toEqual({ ok: true, deleted: 125 });
		expect(deleteSpy).not.toHaveBeenCalled();
		expect(deleteManyBooks).toHaveBeenCalledTimes(2);
		expect(deleteManyBodies).toHaveBeenCalledTimes(2);
		expect((await callRoute("list", userA)) as { items: unknown[] }).toMatchObject({ items: [] });
	});

	it("paginates the admin Bookshelf table while preserving total stats", async () => {
		const totalBooks = ADMIN_PAGE_SIZE + 12;
		for (let i = 0; i < totalBooks; i++) {
			const k = `user_a:paged_${String(i).padStart(3, "0")}`;
			const ts = new Date(Date.UTC(2026, 10, 1, 0, i)).toISOString();
			await storage.books.put(k, {
				userId: "user_a",
				bookId: `paged_${String(i).padStart(3, "0")}`,
				title: `Paged ${i}`,
				format: "text",
				bytes: 1024,
				createdAt: ts,
				updatedAt: ts,
				openedAt: ts,
				progress: null,
			});
		}

		type AdminPage = {
			blocks: Array<{
				type: string;
				items?: Array<{ label: string; value: number | string }>;
				rows?: Array<{ title: string }>;
				next_cursor?: string;
				elements?: Array<{ action_id: string; value?: string }>;
			}>;
		};
		const getTable = (page: AdminPage) => page.blocks.find((b) => b.type === "table");
		const getStats = (page: AdminPage) => page.blocks.find((b) => b.type === "stats");
		const getPrev = (page: AdminPage) =>
			page.blocks.find((b) => b.type === "actions")?.elements?.find((e) => e.action_id === "page");

		const page1 = (await callRoute("admin", userA, {
			type: "page_load",
			page: "/books",
		})) as AdminPage;
		expect(getStats(page1)?.items?.[0]?.value).toBe(totalBooks);
		expect(getTable(page1)?.rows).toHaveLength(ADMIN_PAGE_SIZE);
		expect(getTable(page1)?.next_cursor).toBe(String(ADMIN_PAGE_SIZE));
		expect(getPrev(page1)).toBeUndefined();

		const page2 = (await callRoute("admin", userA, {
			type: "block_action",
			action_id: "page",
			value: { cursor: getTable(page1)?.next_cursor },
		})) as AdminPage;
		expect(getStats(page2)?.items?.[0]?.value).toBe(totalBooks);
		expect(getTable(page2)?.rows).toHaveLength(12);
		expect(getTable(page2)?.next_cursor).toBeUndefined();
		expect(getPrev(page2)?.value).toBe(JSON.stringify({ cursor: "0" }));

		const backToPage1 = (await callRoute("admin", userA, {
			type: "block_action",
			action_id: "page",
			value: getPrev(page2)?.value,
		})) as AdminPage;
		expect(getTable(backToPage1)?.rows).toHaveLength(ADMIN_PAGE_SIZE);
		expect(getTable(backToPage1)?.next_cursor).toBe(String(ADMIN_PAGE_SIZE));
	});

	it.each(["get", "progress"] as const)(
		"does not restore a book removed during %s",
		async (route) => {
			const { book } = (await callRoute("create", userA, { format: "text", source: "本文" })) as {
				book: { id: string };
			};
			const input = {
				id: book.id,
				progress: { ratio: 0.5, updatedAt: "2026-11-29T10:00:00.000Z" },
			};
			if (route === "get") {
				const getBody = storage.bodies.get;
				vi.spyOn(storage.bodies, "get").mockImplementationOnce(async (key) => {
					const body = await getBody(key);
					await callRoute("remove", userA, input);
					return body;
				});
			} else {
				const getMeta = storage.books.getVersioned;
				vi.spyOn(storage.books, "getVersioned").mockImplementationOnce(async (key) => {
					const meta = await getMeta(key);
					await callRoute("remove", userA, input);
					return meta;
				});
			}

			expect(await callRoute(route, userA, input)).toMatchObject({
				ok: false,
				error: { code: "NOT_FOUND" },
			});
			expect(await callRoute("list", userA)).toMatchObject({ items: [] });
		},
	);
});
