import type { Progress } from "../book/types";

const keyFor = (bookId: string) => `lukurauha-progress:${bookId}`;

export function readLocalProgress(bookId: string): Progress | null {
	try {
		const saved = JSON.parse(localStorage.getItem(keyFor(bookId)) ?? "null") as Progress | null;
		if (!saved || typeof saved.ratio !== "number") return null;
		const offset =
			typeof saved.offset === "number" && Number.isInteger(saved.offset) && saved.offset >= 0
				? saved.offset
				: undefined;
		return offset !== undefined
			? { ratio: saved.ratio, offset, updatedAt: saved.updatedAt }
			: { ratio: saved.ratio, updatedAt: saved.updatedAt };
	} catch {
		return null;
	}
}

export function saveLocalProgress(bookId: string, progress: Progress) {
	try {
		localStorage.setItem(keyFor(bookId), JSON.stringify(progress));
	} catch {}
}

export function clearLocalProgress(bookId: string) {
	try {
		localStorage.removeItem(keyFor(bookId));
	} catch {}
}
