import type { RouteContext } from "emdash";
import { beforeEach, describe, expect, it } from "vitest";

import { rewritePassage, models } from "../../src/lib/server/simpler.js";
import { createPlugin, MAX_RECORDS_PER_USER } from "../../src/plugin.js";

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
		async compareAndSet(key: string, expectedRevision: string | null, data: T) {
			if ((map.get(key)?.revision ?? null) !== expectedRevision) return { applied: false };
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
		async count(where?: Record<string, unknown>) {
			let n = 0;
			for (const row of map.values()) {
				if (matches(row.data, where)) n++;
			}
			return n;
		},
		async query(options?: {
			where?: Record<string, unknown>;
			orderBy?: Record<string, "asc" | "desc">;
			limit?: number;
			cursor?: string;
		}) {
			const filtered = [...map.values()].filter((r) => matches(r.data, options?.where));
			const [field, direction] = Object.entries(options?.orderBy ?? {})[0] ?? [];
			if (field) {
				filtered.sort((a, b) => {
					const order = JSON.stringify(a.data[field] ?? "").localeCompare(
						JSON.stringify(b.data[field] ?? ""),
					);
					return direction === "desc" ? -order : order;
				});
			}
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
	let storage: { progress: ReturnType<typeof memoryCollection> };

	const userA = { id: "user_a", name: "Reader A", email: "a@example.com", role: 10 };
	const userB = { id: "user_b", name: "Reader B", email: "b@example.com", role: 10 };

	async function callRoute(
		name: keyof typeof plugin.routes,
		user: typeof userA | null,
		input: unknown = {},
	) {
		const route = plugin.routes[name] as unknown as {
			handler: (ctx: Record<string, unknown>) => Promise<Record<string, unknown>>;
		};
		return route.handler({ user, input, storage });
	}

	beforeEach(() => {
		plugin = createPlugin();
		storage = { progress: memoryCollection() };
	});

	it("exposes reader progress and the simpler passage route", () => {
		expect(Object.keys(plugin.routes).toSorted()).toEqual([
			"get",
			"list",
			"open",
			"progress",
			"simpler",
		]);
	});

	it("records progress per reader and keeps the newest position", async () => {
		await callRoute("progress", userA, {
			id: "entry_1",
			progress: { ratio: 0.7, updatedAt: "2026-11-29T10:00:00.000Z" },
		});
		const olderIgnored = (await callRoute("progress", userA, {
			id: "entry_1",
			progress: { ratio: 0.2, updatedAt: "2026-11-29T09:00:00.000Z" },
		})) as { ok: boolean; record: { progress: { ratio: number } } };
		expect(olderIgnored.ok).toBe(true);
		expect(olderIgnored.record.progress.ratio).toBe(0.7);

		expect(await callRoute("get", userA, { id: "entry_1" })).toMatchObject({
			ok: true,
			record: { id: "entry_1", progress: { ratio: 0.7 } },
		});
		expect(await callRoute("get", userB, { id: "entry_1" })).toMatchObject({
			ok: true,
			record: null,
		});
		expect(await callRoute("list", userB)).toMatchObject({ ok: true, items: [] });
	});

	it("keeps progress when opening and saving progress race on a new book", async () => {
		const firstReads: Array<() => void> = [];
		const getVersioned = storage.progress.getVersioned.bind(storage.progress);
		storage.progress.getVersioned = async (key: string) => {
			const row = await getVersioned(key);
			if (!row && firstReads.length < 2) {
				await new Promise<void>((resolve) => {
					firstReads.push(resolve);
					if (firstReads.length === 2) for (const release of firstReads) release();
				});
			}
			return row;
		};

		const [saved, opened] = await Promise.all([
			callRoute("progress", userA, {
				id: "entry_1",
				progress: { ratio: 0.4, updatedAt: "2026-11-29T10:00:00.000Z" },
			}),
			callRoute("open", userA, { id: "entry_1" }),
		]);

		expect(saved).toMatchObject({ ok: true });
		expect(opened).toMatchObject({ ok: true, record: { progress: { ratio: 0.4 } } });
		expect(await callRoute("get", userA, { id: "entry_1" })).toMatchObject({
			ok: true,
			record: { progress: { ratio: 0.4 } },
		});
	});

	it("keeps progress when the reader's last free record is taken by the same book", async () => {
		for (let i = 0; i < MAX_RECORDS_PER_USER - 1; i++) {
			await storage.progress.put(`user_a:e${i}`, {
				userId: "user_a",
				entryId: `e${i}`,
				progress: null,
				openedAt: null,
			});
		}
		let releaseProgress = () => {};
		const progressPaused = new Promise<void>((resolve) => (releaseProgress = resolve));
		let pauseNext = true;
		const getVersioned = storage.progress.getVersioned.bind(storage.progress);
		storage.progress.getVersioned = async (key: string) => {
			const row = await getVersioned(key);
			if (!row && pauseNext) {
				pauseNext = false;
				await progressPaused;
			}
			return row;
		};

		const saving = callRoute("progress", userA, {
			id: "last",
			progress: { ratio: 0.4, updatedAt: "2026-11-29T10:00:00.000Z" },
		});
		expect(await callRoute("open", userA, { id: "last" })).toMatchObject({ ok: true });
		releaseProgress();

		expect(await saving).toMatchObject({ ok: true, record: { progress: { ratio: 0.4 } } });
		expect(await callRoute("get", userA, { id: "last" })).toMatchObject({
			ok: true,
			record: { progress: { ratio: 0.4 } },
		});
	});

	it("lists a reader's books most recently opened first", async () => {
		await callRoute("open", userA, { id: "first" });
		await new Promise((r) => setTimeout(r, 5));
		await callRoute("open", userA, { id: "second" });
		const list = (await callRoute("list", userA)) as { items: Array<{ id: string }> };
		expect(list.items.map((r) => r.id)).toEqual(["second", "first"]);
	});

	it("rejects invalid ids and requires a signed-in reader", async () => {
		expect(await callRoute("open", userA, { id: "../x" })).toMatchObject({
			ok: false,
			error: { code: "VALIDATION_ERROR" },
		});
		await expect(callRoute("list", null)).rejects.toThrow("NOT_AUTHENTICATED");
	});

	it("caps the number of records per reader", async () => {
		for (let i = 0; i < MAX_RECORDS_PER_USER; i++) {
			await storage.progress.put(`user_a:e${i}`, {
				userId: "user_a",
				entryId: `e${i}`,
				progress: null,
				openedAt: null,
			});
		}
		expect(await callRoute("open", userA, { id: "one_more" })).toMatchObject({
			ok: false,
			error: { code: "LIMIT_REACHED" },
		});
		expect(await callRoute("open", userA, { id: "e1" })).toMatchObject({ ok: true });
	});
});

it("only rewrites live paragraphs, reuses accepted text by model, and caps attempts", async () => {
	const passage = "12月17日、私は3冊まで借りられると思った。ただし、雑誌は借りられない。";
	const approved = "12月17日、私は3冊までなら借りられると思った。ただし、雑誌は借りられない。";
	let enabled = false;
	let model: string = models[0];
	let status = "draft";
	const input = { id: "book", passage };
	const user = { id: "reader" };
	const ctx = {
		input,
		user,
		settings: { get: (key: string) => (key === "simplerEnabled" ? enabled : model) },
		content: {
			get: () => ({ id: "book", status, liveRevisionId: "live", draftRevisionId: "private" }),
			getRevision: (_collection: string, _book: string, id: string) =>
				id === "live"
					? { data: { body: [{ _type: "block", children: [{ _type: "span", text: passage }] }] } }
					: null,
		},
		storage: { rewrites: memoryCollection(), rewriteQuota: memoryCollection() },
	};
	let calls = 0;
	let response = approved;
	const run = () =>
		rewritePassage(
			ctx as unknown as RouteContext,
			{ collection: "library", fields: { content: "body" } },
			async () => ({
				run: async (_model, options) => {
					++calls;
					expect(options.messages[1]).toEqual({ role: "user", content: passage });
					return { response };
				},
			}),
		);
	expect(await run()).toEqual({ ok: false });
	enabled = true;
	expect(await run()).toEqual({ ok: false });
	status = "published";
	input.passage = "未公開の段落";
	expect(await run()).toEqual({ ok: false });
	input.passage = passage;
	user.id = "";
	expect(await run()).toEqual({ ok: false });
	expect(calls).toBe(0);
	user.id = "reader";
	expect(await run()).toEqual({ ok: true, text: approved });
	user.id = "other";
	expect(await run()).toEqual({ ok: true, text: approved });
	expect(calls).toBe(1);
	status = "draft";
	expect(await run()).toEqual({ ok: false });
	status = "published";
	enabled = false;
	expect(await run()).toEqual({ ok: false });
	enabled = true;
	model = "unsupported";
	expect(await run()).toEqual({ ok: false });
	expect(calls).toBe(1);
	model = models[1];
	response = approved.replace("3冊", "30冊");
	for (let attempt = 0; attempt < 12; attempt++) expect(await run()).toEqual({ ok: false });
	expect(calls).toBe(11);
});
