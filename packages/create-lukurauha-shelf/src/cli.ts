import { existsSync } from "node:fs";
import { cp, mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { createInterface } from "node:readline/promises";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

const PACKAGE_INVALID_CHARS = /[^a-z0-9._-]+/g;
const LEADING_TRAILING_DASHES = /^-+|-+$/g;
const TEMPLATE_EXTENSIONS = new Set([".md", ".mjs", ".css", ".ts"]);
const SHELL_SAFE_PATH = /^[A-Za-z0-9_/.,:@%+=-]+$/;

export interface ScaffoldOptions {
	name?: string;
	title?: string;
	shelfVersion?: string;
}

export interface ScaffoldResult {
	dir: string;
	packageName: string;
}

function toPackageName(dirName: string): string {
	const cleaned = dirName
		.trim()
		.toLowerCase()
		.replace(PACKAGE_INVALID_CHARS, "-")
		.replace(LEADING_TRAILING_DASHES, "");
	return cleaned || "lukurauha-shelf-site";
}

function quoteForShell(value: string): string {
	const target = value.startsWith("-") ? `./${value}` : value;
	if (SHELL_SAFE_PATH.test(target)) {
		return target;
	}
	return `'${target.replaceAll("'", `'\\''`)}'`;
}

function defaultTemplateDir(): string {
	return fileURLToPath(new URL("../template", import.meta.url));
}

async function copyTemplateDir(
	srcDir: string,
	destDir: string,
	replacements: Record<string, string>,
) {
	await mkdir(destDir, { recursive: true });
	const entries = await readdir(srcDir, { withFileTypes: true });

	for (const entry of entries) {
		const srcPath = path.join(srcDir, entry.name);
		const destName = entry.name === "_gitignore" ? ".gitignore" : entry.name;
		const destPath = path.join(destDir, destName);

		if (entry.isDirectory()) {
			await copyTemplateDir(srcPath, destPath, replacements);
			continue;
		}

		const ext = path.extname(entry.name);
		if (TEMPLATE_EXTENSIONS.has(ext) || entry.name === "_gitignore") {
			let content = await readFile(srcPath, "utf8");
			for (const [token, value] of Object.entries(replacements)) {
				content = content.replaceAll(token, () => value);
			}
			await writeFile(destPath, content, "utf8");
		} else {
			await cp(srcPath, destPath);
		}
	}
}

export async function scaffoldProject(
	targetDir: string,
	options: ScaffoldOptions = {},
): Promise<ScaffoldResult> {
	const resolvedDir = path.resolve(targetDir);
	if (existsSync(resolvedDir)) {
		const existing = await readdir(resolvedDir);
		if (existing.length > 0) {
			throw new Error(`Target directory "${targetDir}" already exists and is not empty.`);
		}
	}

	const baseName = path.basename(resolvedDir);
	const packageName = options.name ?? toPackageName(baseName);
	const title = options.title?.trim() || "lukurauha";

	const replacements: Record<string, string> = {
		__SHELF_TITLE__: title,
		__SHELF_CONFIG__: title === "lukurauha" ? "" : `{ title: ${JSON.stringify(title)} }`,
	};

	await copyTemplateDir(defaultTemplateDir(), resolvedDir, replacements);

	const packagePath = path.join(resolvedDir, "package.json");
	const manifest = JSON.parse(await readFile(packagePath, "utf8")) as {
		name: string;
		dependencies: Record<string, string>;
	};
	manifest.name = packageName;
	manifest.dependencies["@lukurauha/shelf"] =
		options.shelfVersion ?? manifest.dependencies["@lukurauha/shelf"];
	await writeFile(packagePath, `${JSON.stringify(manifest, null, 2)}\n`, "utf8");

	return { dir: resolvedDir, packageName };
}

function printHelp() {
	console.log(`Usage: create-lukurauha-shelf [directory] [options]

Options:
  --title <title>   Site title (default: lukurauha)
  -y, --yes         Use defaults without prompting
  -h, --help        Show this help`);
}

export async function runCli(argv: string[]) {
	const { values, positionals } = parseArgs({
		args: argv,
		allowPositionals: true,
		options: {
			title: { type: "string" },
			yes: { type: "boolean", short: "y", default: false },
			help: { type: "boolean", short: "h", default: false },
		},
	});

	if (values.help) {
		printHelp();
		return;
	}

	let dirArg = positionals[0];
	let titleArg = values.title;

	if (!dirArg && !values.yes && process.stdin.isTTY) {
		const rl = createInterface({ input: process.stdin, output: process.stdout });
		try {
			const dirAnswer = await rl.question("Project directory (my-shelf): ");
			dirArg = dirAnswer.trim() || "my-shelf";
			if (!titleArg) {
				const titleAnswer = await rl.question("Site title (lukurauha): ");
				titleArg = titleAnswer.trim() || undefined;
			}
		} finally {
			rl.close();
		}
	}

	const target = dirArg ?? "my-shelf";
	const result = await scaffoldProject(target, { title: titleArg });
	const relativeDir = path.relative(process.cwd(), result.dir) || ".";

	console.log(`
Created ${result.packageName} in ${relativeDir}

Next steps:
  cd ${quoteForShell(relativeDir)}
  pnpm install
  pnpm dev

Then open http://localhost:4321/ and sign in at:
  http://localhost:4321/_emdash/api/setup/dev-bypass?redirect=/
`);
}
