import { copyFile, mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(fileURLToPath(new URL("..", import.meta.url)));
const docsSourceDir = path.join(root, "docs/src/content/docs/docs");
const packageDocsDir = path.join(root, "packages/shelf/docs");

const USER_DOC_FILES = [
	"index.md",
	"getting-started.md",
	"self-hosting.md",
	"reading.md",
	"data.md",
	"customizing.md",
];

const FRONTMATTER_BLOCK = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/;
const TITLE_LINE = /^title:\s*(.+)$/m;
const DESCRIPTION_LINE = /^description:\s*(.+)$/m;
const OUTER_QUOTES = /^["']|["']$/g;
const RELATIVE_IMAGE_LINE = /^!\[[^\]]*\]\(\.\.\/[^)]+\)\r?\n?/gm;
const EXCESS_BLANK_LINES = /\n{3,}/g;

function stripRelativeImages(markdown) {
	return `${markdown.replace(RELATIVE_IMAGE_LINE, "").replace(EXCESS_BLANK_LINES, "\n\n").trim()}\n`;
}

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
		await writeFile(dest, stripRelativeImages(raw), "utf8");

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
	await copyFile(
		canonicalSeed,
		path.join(root, "packages/create-lukurauha-shelf/template/seed/seed.json"),
	);
}

async function syncShelfVersion() {
	const shelfPkg = JSON.parse(
		await readFile(path.join(root, "packages/shelf/package.json"), "utf8"),
	);
	const versionFile = path.join(root, "packages/create-lukurauha-shelf/src/shelf-version.ts");
	await writeFile(
		versionFile,
		`// Updated automatically by \`pnpm sync:docs\` from packages/shelf/package.json.\nexport const DEFAULT_SHELF_VERSION = "^${shelfPkg.version}";\n`,
		"utf8",
	);
}

await syncDocs();
await syncSeed();
await syncShelfVersion();
