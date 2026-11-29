import { type BookFormat, MAX_SOURCE_BYTES } from "./types.js";

const MARKDOWN_EXT = /\.(md|markdown|mdown|mkd)$/;
const HTML_EXT = /\.(html?|xhtml)$/;
const HTML_START = /^\s*<(!doctype|html|article|body|main)\b/i;
const MARKDOWN_LINE = /^(#{1,6}\s|[-*+]\s|\d+\.\s|>\s|```)/m;

export { MAX_SOURCE_BYTES };

export function detectFormat(name: string, mime = ""): BookFormat | null {
	const lower = name.toLowerCase();
	if (MARKDOWN_EXT.test(lower) || mime === "text/markdown") return "markdown";
	if (HTML_EXT.test(lower) || mime === "text/html") return "html";
	if (lower.endsWith(".txt") || mime === "text/plain") return "text";
	return null;
}

export function guessPastedFormat(text: string): BookFormat {
	if (HTML_START.test(text)) return "html";
	if (MARKDOWN_LINE.test(text)) return "markdown";
	return "text";
}

export function byteLength(text: string) {
	return new TextEncoder().encode(text).byteLength;
}
