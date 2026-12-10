import { copyFile, mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(fileURLToPath(new URL("..", import.meta.url)));
const docsSourceDir = path.join(root, "sites/docs/src/content/docs/docs");
const packageDocsDir = path.join(root, "packages/shelf/docs");

const USER_DOC_FILES = [
	"index.md",
	"data.md",
	"getting-started.md",
	"self-hosting.md",
	"customizing.md",
	"ai-agents.md",
];

const FRONTMATTER_BLOCK = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/;
const TITLE_LINE = /^title:\s*(.+)$/m;
const DESCRIPTION_LINE = /^description:\s*(.+)$/m;
const OUTER_QUOTES = /^["']|["']$/g;

function stripQuotes(value) {
	return value.trim().replace(OUTER_QUOTES, "");
}

async function syncDocs() {
	await mkdir(packageDocsDir, { recursive: true });
	for (const existing of await readdir(packageDocsDir)) {
		if (existing.endsWith(".md")) {
			await rm(path.join(packageDocsDir, existing));
		}
	}

	const indexLines = [
		"# lukurauha shelf documentation (bundled)",
		"",
		"This directory contains the offline Markdown documentation for setup, self-hosting, operation, and customization.",
		"Online docs and machine-readable indexes: https://shelf.lukurauha.me/docs/ (EN), https://shelf.lukurauha.me/ja/docs/ (JA), https://shelf.lukurauha.me/llms.txt, https://shelf.lukurauha.me/ja/llms.txt.",
		"",
	];

	for (const filename of USER_DOC_FILES) {
		const src = path.join(docsSourceDir, filename);
		const dest = path.join(packageDocsDir, filename);
		const raw = await readFile(src, "utf8");
		await writeFile(dest, raw, "utf8");

		const fm = FRONTMATTER_BLOCK.exec(raw)?.[1] ?? "";
		const title = stripQuotes(TITLE_LINE.exec(fm)?.[1] ?? filename);
		const description = stripQuotes(DESCRIPTION_LINE.exec(fm)?.[1] ?? "");
		indexLines.push(`- [${title}](./${filename})${description ? ` — ${description}` : ""}`);
	}

	indexLines.push("");
	await writeFile(path.join(packageDocsDir, "README.md"), indexLines.join("\n"), "utf8");
}

async function syncSeed() {
	const canonicalSeed = path.join(root, "packages/shelf/seed/seed.json");
	await copyFile(canonicalSeed, path.join(root, "demos/shelf/seed/seed.json"));
	await copyFile(canonicalSeed, path.join(root, "demos/shelf-preview/seed/seed.json"));
	await copyFile(
		canonicalSeed,
		path.join(root, "packages/create-lukurauha-shelf/template/seed/seed.json"),
	);
}

async function syncShelfVersion() {
	const shelfPkg = JSON.parse(
		await readFile(path.join(root, "packages/shelf/package.json"), "utf8"),
	);
	const templatePath = path.join(root, "packages/create-lukurauha-shelf/template/package.json");
	const templatePkg = JSON.parse(await readFile(templatePath, "utf8"));
	templatePkg.dependencies["@lukurauha/shelf"] = `^${shelfPkg.version}`;
	await writeFile(templatePath, `${JSON.stringify(templatePkg, null, 2)}\n`, "utf8");
}

await syncDocs();
await syncSeed();
await syncShelfVersion();
