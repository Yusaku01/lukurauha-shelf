const CLOTHS = [
	{ bg: "#1E2B27", ink: "#F7F5EE" },
	{ bg: "#5A6B5F", ink: "#F7F5EE" },
	{ bg: "#B9B39F", ink: "#1E2B27" },
	{ bg: "#7A3B3F", ink: "#F7F5EE" },
	{ bg: "#2F4A55", ink: "#F7F5EE" },
	{ bg: "#C9C3B0", ink: "#1E2B27" },
] as const;

function hash(text: string) {
	let h = 2166136261;
	for (let i = 0; i < text.length; i++) {
		h ^= text.charCodeAt(i);
		h = Math.imul(h, 16777619);
	}
	h ^= h >>> 16;
	h = Math.imul(h, 0x85ebca6b);
	h ^= h >>> 13;
	h = Math.imul(h, 0xc2b2ae35);
	h ^= h >>> 16;
	return h >>> 0;
}

const UNBREAKABLE_RUN =
	/[^\s\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Dash_Punctuation}]+/gu;
const TITLE_WIDTH_CQI = 100;
const GLYPH_WIDTH_EM = 0.65;
const TITLE_SIZE_CQI = 12.5;
const LONG_TITLE_SIZE_CQI = 10.4;
const MIN_TITLE_SIZE_CQI = 6.5;
const LONG_TITLE_LENGTH = 28;

export function coverTitleSize(title: string): number {
	const base = title.length > LONG_TITLE_LENGTH ? LONG_TITLE_SIZE_CQI : TITLE_SIZE_CQI;
	const longestRun = Math.max(1, ...(title.match(UNBREAKABLE_RUN) ?? []).map((run) => run.length));
	const fitting = TITLE_WIDTH_CQI / (longestRun * GLYPH_WIDTH_EM);
	return Math.round(Math.max(MIN_TITLE_SIZE_CQI, Math.min(base, fitting)) * 10) / 10;
}

export function coverFor(id: string) {
	return { cloth: CLOTHS[hash(id) % CLOTHS.length] };
}

// Covers never display wider than 11rem; images are requested at that size (and twice that for dense screens).
const COVER_WIDTH = 180;
const COVER_HEIGHT = 270;

/** Smallest size, at the image's own ratio, that still fills a cover. `undefined` when the size is unknown. */
export function coverImageSize(image: unknown): { width: number; height: number } | undefined {
	if (typeof image !== "object" || image === null) return undefined;
	const { width, height } = image as { width?: unknown; height?: unknown };
	if (typeof width !== "number" || typeof height !== "number") return undefined;
	if (!(width > 0 && height > 0)) return undefined;
	const scale = Math.min(1, Math.max(COVER_WIDTH / width, COVER_HEIGHT / height));
	return { width: Math.round(width * scale), height: Math.round(height * scale) };
}
