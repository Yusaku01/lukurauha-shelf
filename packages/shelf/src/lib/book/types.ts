export type BookFormat = "markdown" | "text";

export interface Progress {
	ratio: number;
	offset?: number;
	updatedAt: string;
}

export interface ReadingRecord {
	id: string;
	progress: Progress | null;
	openedAt: string | null;
}

export const MAX_SOURCE_BYTES = 900 * 1024;
