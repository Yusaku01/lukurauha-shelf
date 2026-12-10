import { getEmDashCollection, type ContentEntry, type PortableTextBlock } from "emdash";

export interface BooksSource {
	collection: string;
	fields: { title: string; content: string; author?: string; cover?: string };
}

const ROLE = {
	subscriber: 10,
	contributor: 20,
	author: 30,
	editor: 40,
	admin: 50,
} as const;

export interface ShelfUser {
	id: string;
	role?: unknown;
}

export interface ShelfBook {
	id: string;
	slug: string;
	title: string;
	status: string;
	authorId: string | null;
	createdAt: Date | null;
	author: string | null;
	cover: unknown;
}

type EntryData = Record<string, unknown>;

function roleOf(user: ShelfUser | null | undefined): number {
	return typeof user?.role === "number" ? user.role : 0;
}

export function canWrite(user: ShelfUser | null | undefined): boolean {
	return roleOf(user) >= ROLE.contributor;
}

export function canEdit(user: ShelfUser | null | undefined, book: ShelfBook): boolean {
	const role = roleOf(user);
	if (role >= ROLE.editor) return true;
	if (!user || book.authorId !== user.id) return false;
	return role >= ROLE.author || (role >= ROLE.contributor && book.status === "draft");
}

export function canPublish(user: ShelfUser | null | undefined, book: ShelfBook): boolean {
	const role = roleOf(user);
	if (role >= ROLE.editor) return true;
	return Boolean(user) && book.authorId === user?.id && role >= ROLE.author;
}

function str(value: unknown): string {
	return typeof value === "string" ? value : "";
}

function date(value: unknown): Date | null {
	if (value instanceof Date) return value;
	if (typeof value === "string" && value) {
		const d = new Date(value);
		return Number.isNaN(d.getTime()) ? null : d;
	}
	return null;
}

export function toShelfBook(entry: ContentEntry<EntryData>, config: BooksSource) {
	const data = entry.data;
	const id = str(data.id) || entry.id;
	return {
		id,
		slug: str(data.slug) || id,
		title: str(data[config.fields.title]).trim() || "Untitled",
		status: str(data.status) || "published",
		authorId: str(data.authorId) || null,
		createdAt: date(data.createdAt),
		author: (config.fields.author && str(data[config.fields.author]).trim()) || null,
		cover: (config.fields.cover && data[config.fields.cover]) || null,
	} satisfies ShelfBook;
}

export function bookContent(entry: ContentEntry<EntryData>, config: BooksSource) {
	const value = entry.data[config.fields.content];
	return Array.isArray(value) ? [...(value as PortableTextBlock[])] : [];
}

const SHELF_LIMIT = 200;

export async function listShelfBooks(
	config: BooksSource,
	user: ShelfUser | null | undefined,
): Promise<{ books: ShelfBook[]; drafts: ShelfBook[]; error?: Error }> {
	const published = await getEmDashCollection<string, EntryData>(config.collection, {
		limit: SHELF_LIMIT,
		orderBy: { published_at: "desc" },
	});
	let drafts: ShelfBook[] = [];
	let draftsError: Error | undefined;
	if (user && canWrite(user)) {
		const own = await getEmDashCollection<string, EntryData>(config.collection, {
			status: "draft",
			limit: SHELF_LIMIT,
			where: { author_id: user.id },
			orderBy: { updated_at: "desc" },
		});
		draftsError = own.error;
		if (!own.error) drafts = own.entries.map((e) => toShelfBook(e, config));
	}
	return {
		books: published.entries.map((e) => toShelfBook(e, config)),
		drafts,
		error: published.error ?? draftsError,
	};
}

export function adminUrls(config: Pick<BooksSource, "collection">) {
	const base = `/_emdash/admin/content/${encodeURIComponent(config.collection)}`;
	return {
		home: "/_emdash/admin",
		list: base,
		create: `${base}/new`,
		edit: (id: string) => `${base}/${encodeURIComponent(id)}`,
	};
}
