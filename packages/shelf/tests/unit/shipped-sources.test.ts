import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, normalize, relative } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8")) as { files: string[] };
const shipped = pkg.files.filter((f) => f.startsWith("src/"));
const IMPORT = /(?:from|import)\s*\(?\s*["'](\.{1,2}\/[^"']+)["']/g;

function walk(dir: string): string[] {
	return readdirSync(dir).flatMap((name) => {
		const path = join(dir, name);
		return statSync(path).isDirectory() ? walk(path) : [path];
	});
}

describe("published package", () => {
	// Routes and components ship as source, so every relative import they make must
	// resolve to a file that is also published (see "files" in package.json).
	it("ships every module that shipped sources import", () => {
		const missing: string[] = [];
		for (const entry of shipped) {
			const abs = join(root, entry);
			const files = statSync(abs).isDirectory() ? walk(abs) : [abs];
			for (const file of files) {
				for (const match of readFileSync(file, "utf8").matchAll(IMPORT)) {
					const target = relative(root, normalize(join(dirname(file), match[1] ?? "")));
					if (!shipped.some((s) => target === s || target.startsWith(`${s}/`))) {
						missing.push(`${relative(root, file)} -> ${match[1]}`);
					}
				}
			}
		}
		expect(missing).toEqual([]);
	});
});
