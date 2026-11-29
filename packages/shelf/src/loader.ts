import type { LiveLoader } from "astro/loaders";

import type { BookMeta } from "./lib/book/types.js";
import { getUserBook, listUserBooks, type ShelfLocals } from "./lib/server/library.js";

export interface ShelfBooksCollectionFilter {
	locals: ShelfLocals;
	origin: string;
}

export interface ShelfBookEntryFilter {
	id: string;
	locals: ShelfLocals;
	origin: string;
}

export { getUserBook, listUserBooks, type ShelfLocals };

/**
 * Astro 7 Live Content Layer loader backed by the lukurauha-library EmDash plugin.
 * Books are scoped to the authenticated caller in `locals.user`.
 */
export function shelfBooksLoader(): LiveLoader<
	BookMeta,
	ShelfBookEntryFilter,
	ShelfBooksCollectionFilter
> {
	return {
		name: "@lukurauha/shelf",
		async loadCollection({ filter }) {
			if (!filter) return { entries: [] };
			const items = await listUserBooks(filter.locals, filter.origin);
			return {
				entries: items.map((item) => ({
					id: item.id,
					data: item,
				})),
			};
		},
		async loadEntry({ filter }) {
			if (!filter || typeof filter === "string" || !filter.id) return undefined;
			const book = await getUserBook(filter.locals, filter.origin, filter.id);
			if (!book) return undefined;
			const { html, ...meta } = book;
			return {
				id: book.id,
				data: meta,
				rendered: { html },
			};
		},
	};
}
