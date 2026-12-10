import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdtemp, readFile, realpath, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { afterEach, describe, expect, it, vi } from "vitest";

import { runCli, scaffoldProject } from "../src/cli.js";

async function printedCdLine(root: string, dirName: string): Promise<string> {
	vi.spyOn(process, "cwd").mockReturnValue(root);
	const log = vi.spyOn(console, "log").mockImplementation(() => {});
	await runCli([path.join(root, dirName), "--yes"]);
	const output = log.mock.calls.map((call) => String(call[0])).join("\n");
	const line = output.split("\n").find((entry) => entry.trim().startsWith("cd "));
	if (!line) {
		throw new Error(`No cd line in output:\n${output}`);
	}
	return line.trim();
}

describe("create-lukurauha-shelf", () => {
	const tempDirs: string[] = [];

	afterEach(async () => {
		vi.restoreAllMocks();
		for (const dir of tempDirs.splice(0)) {
			await rm(dir, { recursive: true, force: true });
		}
	});

	it("scaffolds a complete Astro + EmDash project", async () => {
		const root = await mkdtemp(path.join(os.tmpdir(), "lukurauha-scaffold-"));
		tempDirs.push(root);
		const target = path.join(root, "My Reading Shelf");

		const result = await scaffoldProject(target, { title: "わたしの本棚" });
		expect(result.packageName).toBe("my-reading-shelf");

		const pkg = JSON.parse(await readFile(path.join(target, "package.json"), "utf8")) as {
			name: string;
			dependencies: Record<string, string>;
		};
		expect(pkg.name).toBe("my-reading-shelf");
		expect(pkg.dependencies["@lukurauha/shelf"]).toBeDefined();

		const astroConfig = await readFile(path.join(target, "astro.config.mjs"), "utf8");
		expect(astroConfig).toContain("shelfPlugin()");
		expect(astroConfig).toContain('"わたしの本棚"');

		const agents = await readFile(path.join(target, "AGENTS.md"), "utf8");
		expect(agents).toContain("node_modules/@lukurauha/shelf/docs/README.md");
		expect(agents).toContain("https://shelf.lukurauha.me/llms.txt");

		for (const rel of [
			".gitignore",
			"src/live.config.ts",
			"seed/seed.json",
			"public/favicon.svg",
			"README.md",
			"tsconfig.json",
		]) {
			expect(existsSync(path.join(target, rel))).toBe(true);
		}
	});

	it("writes a title with replacement patterns literally", async () => {
		const root = await mkdtemp(path.join(os.tmpdir(), "lukurauha-scaffold-"));
		tempDirs.push(root);
		const title = "Books $& Notes $' $` $$";

		await scaffoldProject(root, { title });

		const configPath = path.join(root, "astro.config.mjs");
		const astroConfig = await readFile(configPath, "utf8");
		expect(astroConfig).toContain(`lukurauhaShelf({ title: ${JSON.stringify(title)} })`);
		expect(() => execFileSync(process.execPath, ["--check", configPath])).not.toThrow();

		const readme = await readFile(path.join(root, "README.md"), "utf8");
		expect(readme.split("\n")[0]).toBe(`# ${title}`);
	});

	it("escapes a custom Shelf dependency path in the project manifest", async () => {
		const root = await mkdtemp(path.join(os.tmpdir(), "lukurauha-scaffold-"));
		tempDirs.push(root);
		const shelfVersion = 'file:../shelf "local"';

		await scaffoldProject(root, { shelfVersion });

		const pkg = JSON.parse(await readFile(path.join(root, "package.json"), "utf8")) as {
			dependencies: Record<string, string>;
		};
		expect(pkg.dependencies["@lukurauha/shelf"]).toBe(shelfVersion);
	});

	it("refuses a non-empty target directory", async () => {
		const root = await mkdtemp(path.join(os.tmpdir(), "lukurauha-nonempty-"));
		tempDirs.push(root);
		await writeFile(path.join(root, "existing.txt"), "keep", "utf8");

		await expect(scaffoldProject(root)).rejects.toThrow("not empty");
	});

	it.each([
		["my-shelf", "cd my-shelf"],
		["My Shelf", "cd 'My Shelf'"],
		["it's $HOME", "cd 'it'\\''s $HOME'"],
		["-", "cd ./-"],
		["-my shelf", "cd './-my shelf'"],
	])("prints a next-step cd for %s that enters the new project", async (dirName, expected) => {
		const root = await mkdtemp(path.join(os.tmpdir(), "lukurauha-cd-"));
		tempDirs.push(root);

		const line = await printedCdLine(root, dirName);
		expect(line).toBe(expected);

		const entered = execFileSync("sh", ["-c", `${line} && pwd -P`], {
			cwd: root,
			encoding: "utf8",
		}).trim();
		expect(entered).toBe(await realpath(path.join(root, dirName)));
	});
});
