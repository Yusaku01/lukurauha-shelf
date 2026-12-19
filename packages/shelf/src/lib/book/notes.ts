export interface BookNote {
	id: string;
	term: string;
	body: string;
}

const NOTE_ID = /^[a-zA-Z0-9_-]+$/;
export const NOTE_PREFIX = "#note-";

export function bookNotes(value: unknown): BookNote[] {
	if (!Array.isArray(value)) return [];
	const notes = new Map<string, BookNote>();
	for (const item of value) {
		if (!item || typeof item !== "object") continue;
		const { id, term, body } = item;
		if (
			typeof id === "string" &&
			NOTE_ID.test(id) &&
			typeof term === "string" &&
			term.trim() &&
			typeof body === "string" &&
			body.trim() &&
			!notes.has(id)
		)
			notes.set(id, { id, term, body });
	}
	return [...notes.values()];
}
