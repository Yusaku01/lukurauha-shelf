import { markdownToPortableText } from "emdash/client";
import { Marked, type Tokens } from "marked";

import { NOTE_PREFIX, type BookNote } from "./notes.js";

interface Footnote extends Tokens.Generic {
	type: "shelfFootnote";
	id: string;
	body: string;
}

const definition = /^ {0,3}\[\^([a-zA-Z0-9_-]+)\]:[ \t]+([^\n]+)(?:\n(?: {4}|\t)[^\n]+)*(?:\n|$)/;
const definitionStart = /(?:^|\n)(?= {0,3}\[\^[a-zA-Z0-9_-]+\]:)/;
const trailingTerm = /[\p{L}\p{N}_-]+$/u;
const hasHiragana = /\p{Script=Hiragana}/u;
const particle = /^[はがをにでへも]$/u;
let japaneseWords: Intl.Segmenter | undefined;

function inferredTerm(text: string) {
	const term = text.match(trailingTerm)?.[0];
	if (!term || !hasHiragana.test(term) || !Intl.Segmenter) return term;

	japaneseWords ??= new Intl.Segmenter("ja", { granularity: "word" });
	let start = 0;
	for (const { index, segment } of japaneseWords.segment(term)) {
		if (index > 0 && particle.test(segment)) start = index + segment.length;
	}
	return term.slice(start) || term;
}

const lexer = new Marked({
	extensions: [
		{
			name: "shelfFootnote",
			level: "block",
			start(source) {
				return source.match(definitionStart)?.index;
			},
			tokenizer(source): Footnote | undefined {
				const match = definition.exec(source);
				if (!match) return undefined;
				return {
					type: "shelfFootnote",
					raw: match[0],
					id: match[1].toLowerCase(),
					body: match[0]
						.slice(match[0].indexOf("]:") + 2)
						.trim()
						.replace(/\n[ \t]+/g, " "),
				};
			},
		},
	],
});

export function markdownWithNotes(source: string, enabled: boolean) {
	const notes = new Map<string, BookNote>();
	if (!source.includes("[^")) return { content: markdownToPortableText(source), notes: [] };

	const definitions = new Map<string, string>();
	const repeated = new Map<string, string[]>();
	const rewritten = lexer
		.lexer(source)
		.map((token) => {
			if (token.type !== "shelfFootnote") return token.raw;
			const { id, body } = token as Footnote;
			if (!enabled) return token.raw.replace("[^", "\\[^");
			if (definitions.has(id)) {
				const duplicates = repeated.get(id) ?? [];
				duplicates.push(token.raw);
				repeated.set(id, duplicates);
				return "";
			}
			definitions.set(id, body);
			return `[^${id}]: ${NOTE_PREFIX}${id}\n`;
		})
		.join("");

	const content = markdownToPortableText(rewritten);
	for (const block of content) {
		if (block["_type"] !== "block" || !block.children?.length) continue;
		const children = block.children;
		for (let i = 0; i < children.length; i++) {
			const span = children[i];
			const link = block.markDefs?.find(
				(def) =>
					span.marks?.includes(def["_key"]) &&
					def["_type"] === "link" &&
					typeof def.href === "string" &&
					def.href.startsWith(NOTE_PREFIX),
			);
			const id = typeof link?.href === "string" ? link.href.slice(NOTE_PREFIX.length) : "";
			const body = definitions.get(id);
			if (!body || !span.text) continue;
			if (span.text.toLowerCase() === `^${id}`) {
				const previous = children[i - 1];
				const term = inferredTerm(previous?.text ?? "");
				const linked = block.markDefs?.some((def) => previous?.marks?.includes(def["_key"]));
				if (!term || !previous || linked || previous.marks?.includes("code")) {
					span.text = `[^${id}]`;
					span.marks = span.marks?.filter((mark) => mark !== link?.["_key"]);
					continue;
				}
				previous.text = previous.text?.slice(0, -term.length);
				span.text = term;
				span.marks = [...new Set([...(previous.marks ?? []), ...(span.marks ?? [])])];
			}
			if (!notes.has(id)) notes.set(id, { id, term: span.text, body });
		}
		block.children = children.filter((span) => span.text);
	}
	const remaining = [...definitions]
		.filter(([id]) => !notes.has(id))
		.map(([id, body]) => `\\[^${id}]: ${body}`);
	for (const duplicates of repeated.values()) {
		remaining.push(...duplicates.map((raw) => raw.trim().replace("[^", "\\[^")));
	}
	if (remaining.length) {
		const existingKeys = new Set(content.map((block) => block["_key"]));
		for (const [index, block] of markdownToPortableText(remaining.join("\n\n")).entries()) {
			let key = `note-definition-${index}`;
			while (existingKeys.has(key)) key += "-";
			existingKeys.add(key);
			content.push({ ...block, _key: key });
		}
	}
	return { content, notes: [...notes.values()] };
}
