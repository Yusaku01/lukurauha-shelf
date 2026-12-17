import { definePlugin } from "emdash";
import type { PluginDescriptor, RouteContext } from "emdash";
import { z } from "zod";

import type { Progress, ReadingRecord } from "./lib/book/types.js";
import { PLUGIN_ID } from "./lib/plugin-id.js";
import { models, rewritePassage } from "./lib/server/simpler.js";
import { shelfCopySettingsSchema } from "./lib/shelf-copy.js";

export { PLUGIN_ID };
const VERSION = "0.2.0";

export const MAX_RECORDS_PER_USER = 5000;

export function shelfPlugin(): PluginDescriptor<Record<string, never>> {
	return {
		id: PLUGIN_ID,
		version: VERSION,
		format: "native",
		entrypoint: "@lukurauha/shelf/plugin",
		options: {},
	};
}

const entryId = z
	.string()
	.min(1)
	.max(128)
	.regex(/^[A-Za-z0-9_-]+$/);

const progressSchema = z.object({
	ratio: z.number().min(0).max(1),
	updatedAt: z.iso.datetime(),
});

const openInput = z.object({ id: entryId });
const progressInput = z.object({ id: entryId, progress: progressSchema });

interface ProgressRecord {
	userId: string;
	entryId: string;
	progress: Progress | null;
	openedAt: string | null;
}

type Storage = {
	progress: import("emdash").StorageCollection<ProgressRecord>;
};

function key(userId: string, id: string) {
	return `${userId}:${id}`;
}

function requireUser(ctx: RouteContext) {
	const id = ctx.user?.id;
	if (!id) throw new Error("NOT_AUTHENTICATED");
	return id;
}

function storage(ctx: RouteContext) {
	return (ctx.storage as unknown as Storage).progress;
}

function invalid(error: z.ZodError) {
	return { ok: false as const, error: { code: "VALIDATION_ERROR", issues: error.issues.length } };
}

function newerProgress(a: Progress | null, b: Progress | null): Progress | null {
	if (!a) return b;
	if (!b) return a;
	return b.updatedAt > a.updatedAt ? b : a;
}

function toRecord(row: ProgressRecord): ReadingRecord {
	return { id: row.entryId, progress: row.progress ?? null, openedAt: row.openedAt ?? null };
}

async function upsert(
	ctx: RouteContext,
	userId: string,
	id: string,
	change: (current: ProgressRecord) => ProgressRecord,
) {
	const records = storage(ctx);
	const k = key(userId, id);
	for (let attempt = 0; attempt < 3; attempt++) {
		const existing = await records.getVersioned(k);
		if (!existing) {
			if ((await records.count({ userId })) >= MAX_RECORDS_PER_USER) {
				if (await records.getVersioned(k)) continue;
				return { ok: false as const, error: { code: "LIMIT_REACHED" } };
			}
			const next = change({ userId, entryId: id, progress: null, openedAt: null });
			const created = await records.compareAndSet(k, null, next);
			if (created.applied) return { ok: true as const, record: toRecord(next) };
			continue;
		}
		const next = change(existing.value);
		const updated = await records.compareAndSet(k, existing.revision, next);
		if (updated.applied) return { ok: true as const, record: toRecord(next) };
	}
	return { ok: false as const, error: { code: "CONFLICT" } };
}

export async function listRecords(ctx: RouteContext, userId: string): Promise<ReadingRecord[]> {
	const items: ReadingRecord[] = [];
	let cursor: string | undefined;
	do {
		const page = await storage(ctx).query({
			where: { userId },
			orderBy: { openedAt: "desc" },
			limit: 100,
			cursor,
		});
		for (const row of page.items) items.push(toRecord(row.data));
		cursor = page.hasMore ? page.cursor : undefined;
	} while (cursor && items.length < MAX_RECORDS_PER_USER);
	return items;
}

export function createPlugin() {
	return definePlugin({
		id: PLUGIN_ID,
		version: VERSION,
		capabilities: ["content:read", "content:revisions:read"],
		admin: {
			settingsSchema: {
				...shelfCopySettingsSchema(),
				simplerEnabled: {
					type: "boolean",
					label: "Enable simpler passages",
					description:
						"Signed-in readers can send one published paragraph to Cloudflare Workers AI. Shelf shares the generated text across readers. Requires an AI binding named AI.",
					default: false,
				},
				simplerModel: {
					type: "select",
					label: "Workers AI model",
					options: models.map((value) => ({ label: value, value })),
					default: models[0],
				},
			},
		},
		storage: {
			rewrites: { indexes: [] },
			rewriteQuota: { indexes: [] },
			progress: { indexes: ["userId", ["userId", "openedAt"]] },
		},
		routes: {
			simpler: {
				permission: "content:read",
				methods: ["POST"],
				handler: async (ctx) => {
					const { default: source } = await import("virtual:lukurauha-shelf/config");
					return rewritePassage(ctx, source, async () => {
						const module = "cloudflare:workers";
						const { env } = await import(module);
						if (!env.AI?.run) throw new Error("Unavailable");
						return env.AI;
					});
				},
			},
			list: {
				permission: "content:read",
				handler: async (ctx) => ({ ok: true, items: await listRecords(ctx, requireUser(ctx)) }),
			},

			get: {
				permission: "content:read",
				handler: async (ctx) => {
					const userId = requireUser(ctx);
					const parsed = openInput.safeParse(ctx.input);
					if (!parsed.success) return invalid(parsed.error);
					const row = await storage(ctx).get(key(userId, parsed.data.id));
					return { ok: true, record: row && row.userId === userId ? toRecord(row) : null };
				},
			},

			open: {
				permission: "content:read",
				methods: ["POST"],
				handler: async (ctx) => {
					const userId = requireUser(ctx);
					const parsed = openInput.safeParse(ctx.input);
					if (!parsed.success) return invalid(parsed.error);
					const openedAt = new Date().toISOString();
					return upsert(ctx, userId, parsed.data.id, (current) => ({ ...current, openedAt }));
				},
			},

			progress: {
				permission: "content:read",
				methods: ["POST"],
				handler: async (ctx) => {
					const userId = requireUser(ctx);
					const parsed = progressInput.safeParse(ctx.input);
					if (!parsed.success) return invalid(parsed.error);
					const openedAt = new Date().toISOString();
					return upsert(ctx, userId, parsed.data.id, (current) => ({
						...current,
						progress: newerProgress(current.progress, parsed.data.progress),
						openedAt,
					}));
				},
			},
		},
	});
}
