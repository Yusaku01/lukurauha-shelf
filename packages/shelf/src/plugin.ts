/**
 * Lukurauha library plugin.
 *
 * Stores the books a signed-in reader created, scoped strictly to that EmDash
 * user. Nothing here is site content: books never appear in collections,
 * search, or public pages, and other users (including admins, through this
 * API) cannot list or read them. The admin "Bookshelf" page shows each user
 * only their own books.
 *
 * Routes mount at /_emdash/api/plugins/lukurauha-shelf/<route>.
 */
import { definePlugin } from "emdash";
import type { PluginDescriptor, RouteContext } from "emdash";
import { z } from "zod";

import { handleAdmin } from "./admin-page.js";
import { byteLength, deriveTitle, toHtml } from "./lib/book/convert.js";
import {
	type BookMeta,
	MAX_BOOKS_PER_USER,
	MAX_SOURCE_BYTES,
	type Progress,
} from "./lib/book/types.js";
import { PLUGIN_ID } from "./lib/plugin-id.js";

export { PLUGIN_ID };
const VERSION = "0.1.0";

export { MAX_BOOKS_PER_USER, MAX_SOURCE_BYTES };

export function shelfPlugin(): PluginDescriptor<Record<string, never>> {
	return {
		id: PLUGIN_ID,
		version: VERSION,
		format: "native",
		entrypoint: "@lukurauha/shelf/plugin",
		options: {},
	};
}

const bookId = z
	.string()
	.min(8)
	.max(64)
	.regex(/^[A-Za-z0-9_-]+$/);
const isoDate = z.iso.datetime();

const progressSchema = z.object({
	ratio: z.number().min(0).max(1),
	updatedAt: isoDate,
});

const createInput = z.object({
	title: z.string().max(300).optional(),
	filename: z.string().max(300).optional(),
	format: z.enum(["markdown", "text", "html"]),
	source: z.string(),
});

const idInput = z.object({ id: bookId });
const progressInput = z.object({ id: bookId, progress: progressSchema });
const EXTENSION = /\.[^.]+$/;

interface BookMetaRecord {
	userId: string;
	bookId: string;
	title: string;
	format: "markdown" | "text" | "html";
	bytes: number;
	createdAt: string;
	updatedAt: string;
	openedAt: string | null;
	progress: Progress | null;
}

interface BookBodyRecord {
	userId: string;
	source: string;
}

type Storage = {
	books: import("emdash").StorageCollection<BookMetaRecord>;
	bodies: import("emdash").StorageCollection<BookBodyRecord>;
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
	return ctx.storage as unknown as Storage;
}

function invalid(error: z.ZodError) {
	return { ok: false as const, error: { code: "VALIDATION_ERROR", issues: error.issues.length } };
}

function publicMeta(meta: BookMetaRecord): BookMeta {
	return {
		id: meta.bookId,
		title: meta.title,
		format: meta.format,
		bytes: meta.bytes,
		createdAt: meta.createdAt,
		updatedAt: meta.updatedAt,
		openedAt: meta.openedAt ?? null,
		progress: meta.progress ?? null,
	};
}

function newerProgress(a: Progress | null, b: Progress | null): Progress | null {
	if (!a) return b;
	if (!b) return a;
	return b.updatedAt > a.updatedAt ? b : a;
}

export type CreateBookInput = z.infer<typeof createInput>;
type CreateResult =
	| { ok: true; book: BookMeta }
	| { ok: false; error: { code: string; maxBytes?: number; maxBooks?: number } };

/** Every book of one reader, most recently opened first. */
export async function listBooks(ctx: RouteContext, userId: string): Promise<BookMeta[]> {
	const items: BookMeta[] = [];
	let cursor: string | undefined;
	do {
		const page = await storage(ctx).books.query({
			where: { userId },
			orderBy: { updatedAt: "desc" },
			limit: 100,
			cursor,
		});
		for (const row of page.items) items.push(publicMeta(row.data));
		cursor = page.hasMore ? page.cursor : undefined;
	} while (cursor && items.length < 2000);
	return items.toSorted((a, b) =>
		(b.openedAt ?? b.updatedAt).localeCompare(a.openedAt ?? a.updatedAt),
	);
}

export async function createBook(
	ctx: RouteContext,
	userId: string,
	input: CreateBookInput,
): Promise<CreateResult> {
	if (!input.source.trim()) return { ok: false, error: { code: "EMPTY_SOURCE" } };
	const bytes = byteLength(input.source);
	if (bytes > MAX_SOURCE_BYTES) {
		return { ok: false, error: { code: "TOO_LARGE", maxBytes: MAX_SOURCE_BYTES } };
	}
	if ((await storage(ctx).books.count({ userId })) >= MAX_BOOKS_PER_USER) {
		return { ok: false, error: { code: "LIMIT_REACHED", maxBooks: MAX_BOOKS_PER_USER } };
	}
	const now = new Date().toISOString();
	const id = crypto.randomUUID().replaceAll("-", "").slice(0, 16);
	const fallback = input.filename?.replace(EXTENSION, "").trim() || undefined;
	const meta: BookMetaRecord = {
		userId,
		bookId: id,
		title: input.title?.trim() || deriveTitle(input.source, input.format, fallback),
		format: input.format,
		bytes,
		createdAt: now,
		updatedAt: now,
		openedAt: now,
		progress: null,
	};
	const k = key(userId, id);
	await storage(ctx).bodies.put(k, { userId, source: input.source });
	await storage(ctx).books.put(k, meta);
	return { ok: true, book: publicMeta(meta) };
}

export async function removeBook(ctx: RouteContext, userId: string, id: string) {
	const k = key(userId, id);
	await Promise.all([storage(ctx).bodies.delete(k), storage(ctx).books.delete(k)]);
}

export function createPlugin() {
	return definePlugin({
		id: PLUGIN_ID,
		version: VERSION,
		capabilities: [],
		storage: {
			books: { indexes: ["userId", ["userId", "updatedAt"]] },
			bodies: { indexes: ["userId"] },
		},
		// A Block Kit page (no React entry): only the signed-in user's own books.
		admin: {
			pages: [{ path: "/books", label: "Bookshelf", icon: "books" }],
		},
		routes: {
			list: {
				permission: "content:read",
				handler: async (ctx) => ({ ok: true, items: await listBooks(ctx, requireUser(ctx)) }),
			},

			get: {
				permission: "content:read",
				handler: async (ctx) => {
					const userId = requireUser(ctx);
					const parsed = idInput.safeParse(ctx.input);
					if (!parsed.success) return invalid(parsed.error);
					const k = key(userId, parsed.data.id);
					const { books, bodies } = storage(ctx);
					const body = await bodies.get(k);
					if (!body || body.userId !== userId) {
						return { ok: false, error: { code: "NOT_FOUND" } };
					}
					// Read-only: the reader page may be prerendered on hover, so opening is
					// recorded separately by the `open` route once the page is shown.
					const meta = await books.get(k);
					if (!meta || meta.userId !== userId) {
						return { ok: false, error: { code: "NOT_FOUND" } };
					}
					return {
						ok: true,
						book: { ...publicMeta(meta), html: toHtml(body.source, meta.format) },
					};
				},
			},

			/** Mark a book as opened now (moves it to the front of the shelf). */
			open: {
				permission: "content:read",
				methods: ["POST"],
				handler: async (ctx) => {
					const userId = requireUser(ctx);
					const parsed = idInput.safeParse(ctx.input);
					if (!parsed.success) return invalid(parsed.error);
					const updated = await storage(ctx).books.updateIf(key(userId, parsed.data.id), {
						where: { userId },
						set: { openedAt: new Date().toISOString() },
					});
					if (!updated.applied) return { ok: false, error: { code: "NOT_FOUND" } };
					return { ok: true };
				},
			},

			create: {
				permission: "content:read",
				methods: ["POST"],
				request: { body: "json", maxBytes: 2 * 1024 * 1024 },
				handler: async (ctx) => {
					const userId = requireUser(ctx);
					const parsed = createInput.safeParse(ctx.input);
					if (!parsed.success) return invalid(parsed.error);
					return createBook(ctx, userId, parsed.data);
				},
			},

			progress: {
				permission: "content:read",
				methods: ["POST"],
				handler: async (ctx) => {
					const userId = requireUser(ctx);
					const parsed = progressInput.safeParse(ctx.input);
					if (!parsed.success) return invalid(parsed.error);
					const k = key(userId, parsed.data.id);
					const { books } = storage(ctx);
					for (let attempt = 0; attempt < 3; attempt++) {
						const existing = await books.getVersioned(k);
						if (!existing) return { ok: false, error: { code: "NOT_FOUND" } };
						const progress = newerProgress(existing.value.progress, parsed.data.progress);
						const updated = await books.compareAndSet(k, existing.revision, {
							...existing.value,
							progress,
							openedAt: new Date().toISOString(),
						});
						if (updated.applied) return { ok: true, progress };
					}
					return { ok: false, error: { code: "CONFLICT" } };
				},
			},

			remove: {
				permission: "content:read",
				methods: ["POST"],
				handler: async (ctx) => {
					const userId = requireUser(ctx);
					const parsed = idInput.safeParse(ctx.input);
					if (!parsed.success) return invalid(parsed.error);
					await removeBook(ctx, userId, parsed.data.id);
					return { ok: true };
				},
			},

			/** Block Kit admin page: the signed-in user's own books (see admin-page.ts). */
			admin: {
				permission: "content:read",
				handler: async (ctx) =>
					handleAdmin(ctx, requireUser(ctx), { listBooks, createBook, removeBook }),
			},

			clear: {
				permission: "content:read",
				methods: ["POST"],
				handler: async (ctx) => {
					const userId = requireUser(ctx);
					const { books, bodies } = storage(ctx);
					let deleted = 0;
					for (let round = 0; round < 30; round++) {
						const page = await books.query({
							where: { userId },
							limit: 100,
						});
						if (page.items.length === 0) break;
						const keys = page.items.map((row) => key(userId, row.data.bookId));
						const [, removed] = await Promise.all([
							bodies.deleteMany(keys),
							books.deleteMany(keys),
						]);
						deleted += removed;
					}
					return { ok: true, deleted };
				},
			},
		},
	});
}
