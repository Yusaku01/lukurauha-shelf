import { describe, expect, it } from "vitest";

import { deriveSlug, retrySlug } from "../../src/lib/book/client-meta.js";

const SHORT_ID = /^[a-z2-9]{7}$/;

describe("deriveSlug", () => {
	it("turns a Latin title into a short readable slug", () => {
		expect(deriveSlug("The Clock Shop on Market Street")).toBe("the-clock-shop-on-market-street");
		expect(deriveSlug("Café Notes: Part 2!")).toBe("cafe-notes-part-2");
	});

	it("cuts long Latin titles at a word boundary", () => {
		const slug = deriveSlug(
			"A very long essay title that keeps going well past what fits in a tidy address bar",
		);
		expect(slug.length).toBeLessThanOrEqual(48);
		expect(slug.endsWith("-")).toBe(false);
		expect(slug.startsWith("a-very-long-essay-title")).toBe(true);
	});

	it("uses a short ASCII id for Japanese or mixed titles", () => {
		expect(deriveSlug("商店街の時計屋")).toMatch(SHORT_ID);
		expect(deriveSlug("Astro 入門")).toMatch(SHORT_ID);
	});

	it("uses a short id when nothing readable is left", () => {
		expect(deriveSlug("!!")).toMatch(SHORT_ID);
	});
});

describe("retrySlug", () => {
	it("adds a short suffix and stays within the length limit", () => {
		const base = "a".repeat(48);
		const retried = retrySlug(base);
		expect(retried.length).toBeLessThanOrEqual(48);
		expect(retried).toMatch(/^a+-[a-z2-9]{4}$/);
		expect(retrySlug("clock-shop")).toMatch(/^clock-shop-[a-z2-9]{4}$/);
	});
});
