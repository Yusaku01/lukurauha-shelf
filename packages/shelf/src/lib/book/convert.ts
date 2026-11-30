import { marked } from "marked";
import sanitizeHtml from "sanitize-html";

import { byteLength, detectFormat, guessPastedFormat } from "./client-meta.js";
import type { BookFormat } from "./types.js";

export { byteLength, detectFormat, guessPastedFormat };

const ALLOWED_TAGS = [
	"h1",
	"h2",
	"h3",
	"h4",
	"h5",
	"h6",
	"p",
	"br",
	"hr",
	"blockquote",
	"ul",
	"ol",
	"li",
	"dl",
	"dt",
	"dd",
	"pre",
	"code",
	"kbd",
	"samp",
	"em",
	"strong",
	"b",
	"i",
	"u",
	"s",
	"del",
	"ins",
	"mark",
	"small",
	"sub",
	"sup",
	"a",
	"img",
	"figure",
	"figcaption",
	"table",
	"thead",
	"tbody",
	"tfoot",
	"tr",
	"th",
	"td",
	"ruby",
	"rt",
	"rp",
	"abbr",
	"cite",
	"q",
	"span",
];

const NON_TEXT_TAGS = [
	"script",
	"style",
	"textarea",
	"option",
	"xmp",
	"noscript",
	"iframe",
	"nav",
	"header",
	"footer",
	"aside",
	"form",
];

const CRLF = /\r\n?/g;
const PARAGRAPH_BREAK = /\n{2,}/;
const SINGLE_NEWLINE = /\n/g;
const HTML_SPECIAL = /[&<>"']/g;
const FIRST_H1 = /^#\s+(.+)$/m;
const LINE_BREAK = /\r?\n/;
const LINE_MARKS = /^[#>*\-\s]+/;
const WHITESPACE = /\s+/g;
const HTML_TAG = /<[^>]*>/g;
const ARTICLE_MATCH = /<article\b[^>]*>([\s\S]*?)<\/article>/i;
const MAIN_MATCH = /<main\b[^>]*>([\s\S]*?)<\/main>/i;
const BODY_MATCH = /<body\b[^>]*>([\s\S]*?)<\/body>/i;
const H1_MATCH = /<h1\b[^>]*>([\s\S]*?)<\/h1>/i;
const TITLE_MATCH = /<title\b[^>]*>([\s\S]*?)<\/title>/i;
const ENTITY_AMP = /&amp;/gi;
const ENTITY_LT = /&lt;/gi;
const ENTITY_GT = /&gt;/gi;
const ENTITY_QUOT = /&quot;/gi;
const ENTITY_APOS = /&#(?:39|x27);/gi;
const ENTITY_NBSP = /&nbsp;/gi;

function escapeHtml(text: string) {
	return text.replace(HTML_SPECIAL, (c) => `&#${c.charCodeAt(0)};`);
}

function decodeBasicEntities(text: string) {
	return text
		.replace(ENTITY_LT, "<")
		.replace(ENTITY_GT, ">")
		.replace(ENTITY_QUOT, '"')
		.replace(ENTITY_APOS, "'")
		.replace(ENTITY_NBSP, " ")
		.replace(ENTITY_AMP, "&");
}

function textToHtml(text: string) {
	return text
		.replace(CRLF, "\n")
		.split(PARAGRAPH_BREAK)
		.map((p) => p.trim())
		.filter(Boolean)
		.map((p) => `<p>${escapeHtml(p).replace(SINGLE_NEWLINE, "<br>")}</p>`)
		.join("\n");
}

function extractReadableHtml(html: string) {
	const article = ARTICLE_MATCH.exec(html);
	if (article?.[1]) return article[1];
	const main = MAIN_MATCH.exec(html);
	if (main?.[1]) return main[1];
	const body = BODY_MATCH.exec(html);
	if (body?.[1]) return body[1];
	return html;
}

export function toHtml(source: string, format: BookFormat): string {
	const raw =
		format === "markdown"
			? marked.parse(source, { async: false, gfm: true })
			: format === "html"
				? extractReadableHtml(source)
				: textToHtml(source);

	return sanitizeHtml(raw, {
		allowedTags: ALLOWED_TAGS,
		nonTextTags: NON_TEXT_TAGS,
		allowedAttributes: {
			"*": ["lang", "dir", "title"],
			a: ["href", "target", "rel"],
			img: ["src", "alt", "loading"],
			th: ["colspan", "rowspan"],
			td: ["colspan", "rowspan"],
		},
		allowedSchemes: ["http", "https", "mailto"],
		allowedSchemesByTag: {
			img: ["http", "https"],
		},
		allowProtocolRelative: false,
		transformTags: {
			a: (_tagName, attribs) => {
				if (!attribs.href) return { tagName: "a", attribs };
				return {
					tagName: "a",
					attribs: {
						...attribs,
						target: "_blank",
						rel: "noopener noreferrer",
					},
				};
			},
			img: (_tagName, attribs) => ({
				tagName: "img",
				attribs: {
					...attribs,
					loading: "lazy",
				},
			}),
		},
	});
}

function stripHtmlText(fragment: string) {
	return decodeBasicEntities(fragment.replace(HTML_TAG, " "));
}

export function deriveTitle(source: string, format: BookFormat, fallback = "Untitled"): string {
	if (format === "markdown") {
		const h = FIRST_H1.exec(source);
		if (h?.[1]) return clip(h[1]);
	}
	if (format === "html") {
		const h1 = H1_MATCH.exec(source);
		const titleTag = TITLE_MATCH.exec(source);
		const candidate = h1?.[1] ?? titleTag?.[1];
		if (candidate) {
			const clean = stripHtmlText(candidate);
			if (clean.trim()) return clip(clean);
		}
	}
	const line = source
		.split(LINE_BREAK)
		.map((l) => l.replace(LINE_MARKS, "").trim())
		.find(Boolean);
	return line ? clip(line) : fallback;
}

function clip(s: string, max = 80) {
	const t = s.replace(WHITESPACE, " ").trim();
	return t.length > max ? `${t.slice(0, max - 1)}…` : t;
}
