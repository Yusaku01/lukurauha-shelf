import { type BookFormat, MAX_SOURCE_BYTES } from "./types.js";

const MARKDOWN_EXT = /\.(md|markdown|mdown|mkd)$/;
const MARKDOWN_LINE = /^(#{1,6}\s|[-*+]\s|\d+\.\s|>\s|```)/m;
const FIRST_H1 = /^#\s+(.+?)\s*#*\s*$/m;
const LINE_BREAK = /\r?\n/;
const LINE_MARKS = /^(#{1,6}\s+|[-*+>]\s+|\d+\.\s+)/;
const WHITESPACE = /\s+/g;
const EXTENSION = /\.[^.]+$/;

export { MAX_SOURCE_BYTES };

export function detectFormat(name: string, mime = ""): BookFormat | null {
	const lower = name.toLowerCase();
	if (MARKDOWN_EXT.test(lower) || mime === "text/markdown") return "markdown";
	if (lower.endsWith(".txt") || mime === "text/plain") return "text";
	return null;
}

export function guessPastedFormat(text: string): BookFormat {
	return MARKDOWN_LINE.test(text) ? "markdown" : "text";
}

export function byteLength(text: string) {
	return new TextEncoder().encode(text).byteLength;
}

export function deriveTitle(source: string, format: BookFormat, filename?: string): string {
	if (format === "markdown") {
		const h = FIRST_H1.exec(source);
		if (h?.[1]) return clip(h[1]);
	}
	const line = source
		.split(LINE_BREAK)
		.map((l) => l.replace(LINE_MARKS, "").trim())
		.find(Boolean);
	if (line) return clip(line);
	return filename?.replace(EXTENSION, "").trim() || "Untitled";
}

function clip(s: string, max = 80) {
	const t = s.replace(WHITESPACE, " ").trim();
	return t.length > max ? `${t.slice(0, max - 1)}…` : t;
}
