import { markdownToPortableText } from "emdash/client";

import type { BookFormat } from "./types.js";

type PortableTextBlock = ReturnType<typeof markdownToPortableText>[number];

const PARAGRAPH_BREAK = /\r?\n\s*\r?\n/;
const CRLF = /\r\n?/g;
const SENTENCE_END = /[。．.!?！？」』）)]$/;
const MAX_TITLE_LENGTH = 40;

function looksLikeTitle(paragraph: string, rest: number) {
	return (
		rest > 0 &&
		!paragraph.includes("\n") &&
		paragraph.length <= MAX_TITLE_LENGTH &&
		!SENTENCE_END.test(paragraph)
	);
}

function key(prefix: string, index: number) {
	return `${prefix}${index.toString(36)}`;
}

function textToPortableText(text: string): PortableTextBlock[] {
	const paragraphs = text
		.replace(CRLF, "\n")
		.split(PARAGRAPH_BREAK)
		.map((p) => p.trim())
		.filter(Boolean);
	const titled =
		paragraphs[0] !== undefined && looksLikeTitle(paragraphs[0], paragraphs.length - 1);
	return paragraphs.map((paragraph, i) => ({
		_type: "block",
		_key: key("p", i),
		style: titled && i === 0 ? "h1" : "normal",
		markDefs: [],
		children: [{ _type: "span", _key: key("s", i), text: paragraph, marks: [] }],
	}));
}

export function toPortableText(source: string, format: BookFormat): PortableTextBlock[] {
	return format === "markdown" ? markdownToPortableText(source) : textToPortableText(source);
}
