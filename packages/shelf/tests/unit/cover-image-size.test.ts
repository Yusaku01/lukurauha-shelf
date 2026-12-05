import { describe, expect, it } from "vitest";

import { coverImageSize } from "../../src/lib/book/cover";

describe("coverImageSize", () => {
	it("shrinks a large portrait to the cover width", () => {
		expect(coverImageSize({ width: 960, height: 1478 })).toEqual({ width: 180, height: 277 });
	});

	it("keeps enough width for a landscape image cropped to the cover", () => {
		expect(coverImageSize({ width: 1600, height: 900 })).toEqual({ width: 480, height: 270 });
	});

	it("never enlarges a small image", () => {
		expect(coverImageSize({ width: 100, height: 150 })).toEqual({ width: 100, height: 150 });
	});

	it("returns undefined when the size is unknown", () => {
		for (const image of [null, undefined, "/a.jpg", {}, { width: 0, height: 10 }, { width: 10 }]) {
			expect(coverImageSize(image)).toBeUndefined();
		}
	});
});
