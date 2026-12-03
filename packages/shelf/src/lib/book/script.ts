import type { PortableTextBlock } from "emdash";

export type TextScript = "cjk" | "alphabetic";

const CJK_LETTERS = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/gu;
const LETTERS = /\p{L}/gu;
const SAMPLE_LENGTH = 4000;
const CJK_SHARE = 0.2;

function count(text: string, pattern: RegExp) {
	return text.match(pattern)?.length ?? 0;
}

export function textScript(text: string): TextScript {
	const cjk = count(text, CJK_LETTERS);
	return cjk > 0 && cjk >= count(text, LETTERS) * CJK_SHARE ? "cjk" : "alphabetic";
}

function blockText(block: PortableTextBlock): string {
	const { children } = block as { children?: unknown };
	if (!Array.isArray(children)) return "";
	return children
		.map((child: { text?: unknown }) => (typeof child?.text === "string" ? child.text : ""))
		.join("");
}

export function contentScript(blocks: readonly PortableTextBlock[]): TextScript {
	let sample = "";
	for (const block of blocks) {
		sample += blockText(block);
		if (sample.length >= SAMPLE_LENGTH) break;
	}
	return textScript(sample);
}
