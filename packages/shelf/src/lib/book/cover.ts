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
	// final avalanche so short/similar ids spread across all cloths
	h ^= h >>> 16;
	h = Math.imul(h, 0x85ebca6b);
	h ^= h >>> 13;
	h = Math.imul(h, 0xc2b2ae35);
	h ^= h >>> 16;
	return h >>> 0;
}

export function coverFor(id: string) {
	return { cloth: CLOTHS[hash(id) % CLOTHS.length] };
}
