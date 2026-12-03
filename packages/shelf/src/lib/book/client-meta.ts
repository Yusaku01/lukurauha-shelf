import { type BookFormat, MAX_SOURCE_BYTES } from "./types.js";

const MARKDOWN_EXT = /\.(md|markdown|mdown|mkd)$/;
const MARKDOWN_LINE = /^(#{1,6}\s|[-*+]\s|\d+\.\s|>\s|```)/m;
const FIRST_H1 = /^#\s+(.+?)\s*#*\s*$/m;
const LINE_BREAK = /\r?\n/;
const LINE_MARKS = /^(#{1,6}\s+|[-*+>]\s+|\d+\.\s+)/;
const WHITESPACE = /\s+/g;
const EXTENSION = /\.[^.]+$/;
const COMBINING_MARKS = /\p{M}/gu;
const NON_ASCII = /[^\u0020-\u007e]/;
const NON_SLUG = /[^a-z0-9]+/g;
const EDGE_DASHES = /^-+|-+$/g;
const MAX_SLUG_LENGTH = 48;
const MIN_SLUG_LENGTH = 3;
const SHORT_ID_ALPHABET = "abcdefghijkmnpqrstuvwxyz23456789";
const SHORT_ID_LENGTH = 7;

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

function shortId(length = SHORT_ID_LENGTH): string {
	const bytes = crypto.getRandomValues(new Uint8Array(length));
	return Array.from(bytes, (b) => SHORT_ID_ALPHABET[b % SHORT_ID_ALPHABET.length]).join("");
}

function clipSlug(slug: string) {
	if (slug.length <= MAX_SLUG_LENGTH) return slug;
	const cut = slug.slice(0, MAX_SLUG_LENGTH);
	const boundary = cut.lastIndexOf("-");
	return boundary >= MIN_SLUG_LENGTH ? cut.slice(0, boundary) : cut;
}

export function deriveSlug(title: string): string {
	const latin = title.normalize("NFKD").replace(COMBINING_MARKS, "");
	if (NON_ASCII.test(latin)) return shortId();
	const slug = clipSlug(latin.toLowerCase().replace(NON_SLUG, "-").replace(EDGE_DASHES, ""));
	return slug.length >= MIN_SLUG_LENGTH ? slug : shortId();
}

export function retrySlug(slug: string): string {
	return `${clipSlug(slug).slice(0, MAX_SLUG_LENGTH - 5)}-${shortId(4)}`;
}
