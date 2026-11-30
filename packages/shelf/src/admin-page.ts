/**
 * The "Bookshelf" page in the EmDash admin, rendered with Block Kit.
 *
 * It lists, adds and deletes the signed-in user's own books only. Books stay in
 * the plugin's private storage, so other users (admins included) never see them
 * here, and they never become site content.
 */
import type { RouteContext } from "emdash";
import { z } from "zod";

import type { BookMeta } from "./lib/book/types.js";

export interface ShelfAdminApi {
	listBooks: (ctx: RouteContext, userId: string) => Promise<BookMeta[]>;
	createBook: (
		ctx: RouteContext,
		userId: string,
		input: { title?: string; format: "markdown" | "text" | "html"; source: string },
	) => Promise<{ ok: true; book: BookMeta } | { ok: false; error: { code: string } }>;
	removeBook: (ctx: RouteContext, userId: string, id: string) => Promise<void>;
}

const interaction = z.discriminatedUnion("type", [
	z.object({ type: z.literal("page_load"), page: z.string().optional() }),
	z.object({
		type: z.literal("block_action"),
		action_id: z.string(),
		value: z.unknown().optional(),
	}),
	z.object({
		type: z.literal("form_submit"),
		action_id: z.string(),
		values: z.record(z.string(), z.unknown()),
	}),
]);

const addValues = z.object({
	title: z.string().max(300).optional(),
	format: z.enum(["markdown", "text", "html"]).default("markdown"),
	source: z.string().default(""),
});

export const ADMIN_PAGE_SIZE = 50;

const pageValue = z.object({
	cursor: z.string().optional(),
});

const copy = {
	en: {
		heading: "Bookshelf",
		intro: "Your own books. Other users cannot see them here, and they are never published.",
		books: "Books",
		size: "Total size",
		showing: (from: number, to: number, total: number) => `Showing ${from}–${to} of ${total}`,
		previousPage: "Previous page",
		addHeading: "Add a book",
		title: "Title (optional)",
		format: "Format",
		source: "Text",
		sourceHint: "Paste the text to read",
		add: "Add book",
		added: (title: string) => `Added "${title}"`,
		empty: "No books yet",
		colTitle: "Title",
		colFormat: "Format",
		colRead: "Read",
		colOpened: "Last opened",
		colActions: "",
		delete: "Delete",
		confirmTitle: "Delete this book?",
		confirmText: (title: string) =>
			`"${title}" will be removed from every device. This cannot be undone.`,
		cancel: "Cancel",
		deleted: "Deleted",
		errors: {
			EMPTY_SOURCE: "Paste some text first.",
			TOO_LARGE: "Books can be up to 900 KB.",
			LIMIT_REACHED: "You have reached 500 books.",
		} as Record<string, string>,
		failed: "Could not add the book.",
	},
	ja: {
		heading: "本棚",
		intro: "あなた自身の本です。ほかの利用者からは見えず、公開もされません。",
		books: "冊数",
		size: "合計サイズ",
		showing: (from: number, to: number, total: number) => `${total} 冊中 ${from}〜${to} 冊目を表示`,
		previousPage: "前のページ",
		addHeading: "本を追加",
		title: "題名（省略可）",
		format: "形式",
		source: "本文",
		sourceHint: "読みたい文章を貼り付けてください",
		add: "追加する",
		added: (title: string) => `「${title}」を追加しました`,
		empty: "まだ本がありません",
		colTitle: "題名",
		colFormat: "形式",
		colRead: "読んだ位置",
		colOpened: "最後に開いた日時",
		colActions: "",
		delete: "削除",
		confirmTitle: "この本を削除しますか？",
		confirmText: (title: string) => `「${title}」をすべての端末から削除します。元に戻せません。`,
		cancel: "やめる",
		deleted: "削除しました",
		errors: {
			EMPTY_SOURCE: "本文を貼り付けてください。",
			TOO_LARGE: "1冊 900 KB までです。",
			LIMIT_REACHED: "500 冊に達しています。",
		} as Record<string, string>,
		failed: "本を追加できませんでした。",
	},
};

type Copy = (typeof copy)["en"];

function kb(bytes: number) {
	if (bytes === 0) return "0 KB";
	return bytes < 1024 * 1024
		? `${Math.max(1, Math.round(bytes / 1024))} KB`
		: `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

function parseOffset(value: unknown): number {
	const parsed = pageValue.safeParse(value);
	if (!parsed.success || !parsed.data.cursor) return 0;
	const n = Number.parseInt(parsed.data.cursor, 10);
	return Number.isFinite(n) && n > 0 ? n : 0;
}

function render(
	t: Copy,
	books: BookMeta[],
	toast?: { message: string; type: "success" | "error" },
	requestedOffset = 0,
) {
	const total = books.reduce((sum, b) => sum + b.bytes, 0);
	const maxOffset =
		books.length > 0 ? Math.floor((books.length - 1) / ADMIN_PAGE_SIZE) * ADMIN_PAGE_SIZE : 0;
	const offset = Math.min(Math.max(0, requestedOffset), maxOffset);
	const pageBooks = books.slice(offset, offset + ADMIN_PAGE_SIZE);
	const nextOffset = offset + pageBooks.length;
	const nextCursor = nextOffset < books.length ? String(nextOffset) : undefined;
	const prevOffset = Math.max(0, offset - ADMIN_PAGE_SIZE);
	const paginationBlocks =
		books.length > ADMIN_PAGE_SIZE
			? [
					{
						type: "context",
						text: t.showing(offset + 1, nextOffset, books.length),
					},
					...(offset > 0
						? [
								{
									type: "actions",
									elements: [
										{
											type: "button",
											action_id: "page",
											label: t.previousPage,
											value: JSON.stringify({ cursor: String(prevOffset) }),
										},
									],
								},
							]
						: []),
				]
			: [];

	return {
		...(toast ? { toast } : {}),
		blocks: [
			{ type: "header", text: t.heading },
			{ type: "context", text: t.intro },
			{
				type: "stats",
				items: [
					{ label: t.books, value: books.length },
					{ label: t.size, value: kb(total) },
				],
			},
			{
				type: "table",
				block_id: "books",
				page_action_id: "page",
				...(nextCursor ? { next_cursor: nextCursor } : {}),
				empty_text: t.empty,
				columns: [
					{ key: "title", label: t.colTitle },
					{ key: "format", label: t.colFormat, format: "badge" },
					{ key: "read", label: t.colRead },
					{ key: "opened", label: t.colOpened, format: "relative_time" },
					{ key: "actions", label: t.colActions, format: "element" },
				],
				rows: pageBooks.map((b) => ({
					title: b.title,
					format: b.format,
					read: `${Math.round((b.progress?.ratio ?? 0) * 100)}%`,
					opened: b.openedAt ?? b.createdAt,
					actions: {
						type: "button",
						action_id: "delete",
						label: t.delete,
						style: "danger",
						value: b.id,
						confirm: {
							title: t.confirmTitle,
							text: t.confirmText(b.title),
							confirm: t.delete,
							deny: t.cancel,
							style: "danger",
						},
					},
				})),
			},
			...paginationBlocks,
			{ type: "divider" },
			{ type: "header", text: t.addHeading },
			{
				type: "form",
				block_id: "add",
				fields: [
					{ type: "text_input", action_id: "title", label: t.title },
					{
						type: "select",
						action_id: "format",
						label: t.format,
						initial_value: "markdown",
						options: [
							{ label: "Markdown", value: "markdown" },
							{ label: "Text", value: "text" },
							{ label: "HTML", value: "html" },
						],
					},
					{
						type: "text_input",
						action_id: "source",
						label: t.source,
						placeholder: t.sourceHint,
						multiline: true,
					},
				],
				submit: { label: t.add, action_id: "add" },
			},
		],
	};
}

export async function handleAdmin(ctx: RouteContext, userId: string, api: ShelfAdminApi) {
	const t = ctx.ui?.locale?.toLowerCase().startsWith("ja") ? copy.ja : copy.en;
	const parsed = interaction.safeParse(ctx.input);
	if (!parsed.success) return { blocks: [] };
	const event = parsed.data;

	if (event.type === "form_submit" && event.action_id === "add") {
		const values = addValues.safeParse(event.values);
		if (!values.success) {
			return render(t, await api.listBooks(ctx, userId), { message: t.failed, type: "error" });
		}
		const result = await api.createBook(ctx, userId, values.data);
		const toast = result.ok
			? { message: t.added(result.book.title), type: "success" as const }
			: { message: t.errors[result.error.code] ?? t.failed, type: "error" as const };
		return render(t, await api.listBooks(ctx, userId), toast);
	}

	if (
		event.type === "block_action" &&
		event.action_id === "delete" &&
		typeof event.value === "string"
	) {
		await api.removeBook(ctx, userId, event.value);
		return render(t, await api.listBooks(ctx, userId), { message: t.deleted, type: "success" });
	}

	if (event.type === "block_action" && event.action_id === "page") {
		let raw = event.value;
		if (typeof raw === "string") {
			try {
				raw = JSON.parse(raw);
			} catch {
				raw = undefined;
			}
		}
		return render(t, await api.listBooks(ctx, userId), undefined, parseOffset(raw));
	}

	return render(t, await api.listBooks(ctx, userId));
}
