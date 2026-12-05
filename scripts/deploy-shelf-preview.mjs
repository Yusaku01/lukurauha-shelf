import { spawn } from "node:child_process";
import { appendFile, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(fileURLToPath(new URL("..", import.meta.url)));
const previewDir = path.join(root, "demos/shelf-preview");
const generatedConfigPath = path.join(previewDir, "dist/server/wrangler.json");

const ALIAS_URL_PATTERN = /Version Preview Alias URL:\s*(https:\/\/\S+)/;
const PREVIEW_URL_PATTERN = /Version Preview URL:\s*(https:\/\/\S+)/;
const VALID_ALIAS_PATTERN = /^[a-z0-9][a-z0-9-]{0,38}$/;

function parseArgs(argv) {
	let mode = "preview";
	let alias = "";
	let dryRun = false;

	for (let i = 0; i < argv.length; i += 1) {
		const arg = argv.at(i);
		if (arg === "--mode") {
			mode = argv.at(i + 1) ?? "";
			i += 1;
		} else if (arg === "--alias") {
			alias = argv.at(i + 1) ?? "";
			i += 1;
		} else if (arg === "--dry-run") {
			dryRun = true;
		} else {
			throw new Error(`Unknown argument: ${arg}`);
		}
	}

	if (mode !== "preview" && mode !== "deploy") {
		throw new Error(`--mode must be "preview" or "deploy", got "${mode}"`);
	}
	if (mode === "preview" && !VALID_ALIAS_PATTERN.test(alias)) {
		throw new Error(`--alias must match ${VALID_ALIAS_PATTERN}, got "${alias}"`);
	}

	return { mode, alias, dryRun };
}

async function patchGeneratedWranglerConfig(databaseId) {
	const raw = await readFile(generatedConfigPath, "utf8");
	const config = JSON.parse(raw);

	let patchedDb = false;
	if (Array.isArray(config.d1_databases)) {
		for (const db of config.d1_databases) {
			if (db.binding === "DB") {
				db.database_id = databaseId;
				patchedDb = true;
			}
		}
	}

	if (!patchedDb) {
		throw new Error(`Expected D1 binding "DB" in ${generatedConfigPath}, but none was found.`);
	}

	await writeFile(generatedConfigPath, `${JSON.stringify(config, null, 2)}\n`, "utf8");
}

function runWrangler(args) {
	return new Promise((resolve, reject) => {
		const child = spawn("pnpm", ["exec", "wrangler", ...args], {
			cwd: previewDir,
			env: process.env,
			stdio: ["inherit", "pipe", "pipe"],
		});

		let output = "";
		child.stdout.on("data", (chunk) => {
			const text = chunk.toString();
			output += text;
			process.stdout.write(text);
		});
		child.stderr.on("data", (chunk) => {
			const text = chunk.toString();
			output += text;
			process.stderr.write(text);
		});
		child.on("error", reject);
		child.on("close", (code) => {
			if (code === 0) {
				resolve(output);
			} else {
				reject(new Error(`wrangler exited with status ${code}`));
			}
		});
	});
}

function extractPreviewUrl(output) {
	return ALIAS_URL_PATTERN.exec(output)?.[1] ?? PREVIEW_URL_PATTERN.exec(output)?.[1] ?? "";
}

async function main() {
	const { mode, alias, dryRun } = parseArgs(process.argv.slice(2));
	const databaseId = process.env.SHELF_PREVIEW_D1_DATABASE_ID?.trim() ?? "";

	if (!dryRun && !databaseId) {
		throw new Error("SHELF_PREVIEW_D1_DATABASE_ID is required for remote Cloudflare deploys.");
	}

	if (databaseId) {
		await patchGeneratedWranglerConfig(databaseId);
	}

	const wranglerArgs =
		mode === "preview" ? ["versions", "upload", "--preview-alias", alias] : ["deploy"];

	if (dryRun) {
		wranglerArgs.push("--dry-run");
	}

	const output = await runWrangler(wranglerArgs);

	if (mode === "preview" && !dryRun) {
		const previewUrl = extractPreviewUrl(output);
		if (!previewUrl) {
			throw new Error(
				"Could not find a preview URL in wrangler output. Verify that workers.dev subdomain and preview URLs are enabled on this Cloudflare account.",
			);
		}
		if (process.env.GITHUB_OUTPUT) {
			await appendFile(process.env.GITHUB_OUTPUT, `preview_url=${previewUrl}\n`, "utf8");
		}
	}
}

await main();
