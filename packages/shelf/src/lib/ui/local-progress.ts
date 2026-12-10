import type { Progress } from "../book/types";

const keyFor = (bookId: string) => `lukurauha-progress:${bookId}`;

export function readLocalProgress(bookId: string): Progress | null {
	try {
		const saved = JSON.parse(localStorage.getItem(keyFor(bookId)) ?? "null") as Progress | null;
		return saved && typeof saved.ratio === "number" ? saved : null;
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
