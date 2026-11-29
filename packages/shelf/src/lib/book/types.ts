export type BookFormat = "markdown" | "text" | "html";

export interface Progress {
	ratio: number;
	updatedAt: string;
}

export interface BookMeta {
	id: string;
	title: string;
	format: BookFormat;
	bytes: number;
	createdAt: string;
	updatedAt: string;
	openedAt: string | null;
	progress: Progress | null;
}

export interface Book extends BookMeta {
	html: string;
}

export const MAX_SOURCE_BYTES = 900 * 1024;
export const MAX_BOOKS_PER_USER = 500;
