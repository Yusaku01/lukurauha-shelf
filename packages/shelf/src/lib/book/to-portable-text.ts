import { markdownToPortableText } from "emdash/client";

import type { BookFormat } from "./types.js";

type PortableTextBlock = ReturnType<typeof markdownToPortableText>[number];

const PARAGRAPH_BREAK = /\r?\n\s*\r?\n/;
const CRLF = /\r\n?/g;

function key(prefix: string, index: number) {
	return `${prefix}${index.toString(36)}`;
}

function textToPortableText(text: string): PortableTextBlock[] {
	return text
		.replace(CRLF, "\n")
		.split(PARAGRAPH_BREAK)
		.map((p) => p.trim())
		.filter(Boolean)
		.map((paragraph, i) => ({
			_type: "block",
			_key: key("p", i),
			style: "normal",
			markDefs: [],
			children: [{ _type: "span", _key: key("s", i), text: paragraph, marks: [] }],
		}));
}

export function toPortableText(source: string, format: BookFormat): PortableTextBlock[] {
	return format === "markdown" ? markdownToPortableText(source) : textToPortableText(source);
}
