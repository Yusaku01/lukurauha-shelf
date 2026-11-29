import { PLUGIN_ID } from "../../plugin.js";
import type { Book, BookMeta } from "../book/types.js";

interface ShelfLocalsUser {
	id: string;
	name?: string | null;
	email?: string | null;
	role?: unknown;
	createdAt?: string | Date;
}

export interface ShelfLocals {
	user?: ShelfLocalsUser;
	emdash?: {
		handlePluginApiRoute: (
			pluginId: string,
			method: string,
			path: string,
			request: Request,
			user?: unknown,
		) => Promise<unknown>;
	};
}

interface PluginCallEnvelope {
	success?: boolean;
	data?: { ok?: boolean } & Record<string, unknown>;
	ok?: boolean;
}

function unwrapPayload(raw: unknown): ({ ok?: boolean } & Record<string, unknown>) | null {
	if (!raw || typeof raw !== "object") return null;
	const envelope = raw as PluginCallEnvelope;
	if ("success" in envelope) {
		if (envelope.success === false) return null;
		return envelope.data ?? null;
	}
	return envelope as { ok?: boolean } & Record<string, unknown>;
}

async function callLibraryPlugin<T>(
	locals: ShelfLocals,
	origin: string,
	routePath: string,
	query?: Record<string, string>,
): Promise<T | null> {
	if (!locals.user || !locals.emdash) return null;
	const caller = {
		id: locals.user.id,
		email: locals.user.email ?? "",
		name: locals.user.name ?? "",
		role: locals.user.role ?? "subscriber",
		createdAt: locals.user.createdAt ?? new Date(),
	};
	const url = new URL(`${origin}/_emdash/api/plugins/${PLUGIN_ID}/${routePath}`);
	for (const [k, v] of Object.entries(query ?? {})) {
		url.searchParams.set(k, v);
	}
	const request = new Request(url, { method: "GET" });
	const raw = await locals.emdash.handlePluginApiRoute(
		PLUGIN_ID,
		"GET",
		routePath,
		request,
		caller,
	);
	const payload = unwrapPayload(raw);
	if (!payload || payload.ok === false) return null;
	return payload as T;
}

export async function listUserBooks(locals: ShelfLocals, origin: string): Promise<BookMeta[]> {
	const result = await callLibraryPlugin<{ items: BookMeta[] }>(locals, origin, "list");
	return result?.items ?? [];
}

export async function getUserBook(
	locals: ShelfLocals,
	origin: string,
	id: string,
): Promise<Book | null> {
	const result = await callLibraryPlugin<{ book: Book }>(locals, origin, "get", { id });
	return result?.book ?? null;
}
