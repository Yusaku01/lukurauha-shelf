import type { ReadingRecord } from "../book/types.js";
import { PLUGIN_ID } from "../plugin-id.js";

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

async function callShelfPlugin(
	locals: ShelfLocals,
	origin: string,
	routePath: string,
	query: Record<string, string> = {},
): Promise<({ ok?: boolean } & Record<string, unknown>) | null> {
	if (!locals.user || !locals.emdash) return null;
	const caller = {
		id: locals.user.id,
		email: locals.user.email ?? "",
		name: locals.user.name ?? "",
		role: locals.user.role ?? 10,
		createdAt: locals.user.createdAt ?? new Date(),
	};
	const url = new URL(`${origin}/_emdash/api/plugins/${PLUGIN_ID}/${routePath}`);
	for (const [k, v] of Object.entries(query)) url.searchParams.set(k, v);
	try {
		const raw = await locals.emdash.handlePluginApiRoute(
			PLUGIN_ID,
			"GET",
			routePath,
			new Request(url, { method: "GET" }),
			caller,
		);
		const payload = unwrapPayload(raw);
		return payload && payload.ok !== false ? payload : null;
	} catch {
		return null;
	}
}

export async function listReadingRecords(
	locals: ShelfLocals,
	origin: string,
): Promise<ReadingRecord[]> {
	const payload = await callShelfPlugin(locals, origin, "list");
	return (payload?.items as ReadingRecord[] | undefined) ?? [];
}

export async function getReadingRecord(
	locals: ShelfLocals,
	origin: string,
	id: string,
): Promise<ReadingRecord | null> {
	const payload = await callShelfPlugin(locals, origin, "get", { id });
	return (payload?.record as ReadingRecord | null | undefined) ?? null;
}
