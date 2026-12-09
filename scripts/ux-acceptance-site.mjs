#!/usr/bin/env node

import { execFileSync, spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import {
	existsSync,
	mkdirSync,
	mkdtempSync,
	openSync,
	readFileSync,
	realpathSync,
	rmSync,
	unlinkSync,
	writeFileSync,
} from "node:fs";
import { createRequire } from "node:module";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const ROOT = resolve(import.meta.dirname, "..");
const ACCEPTANCE_DIR = join(ROOT, "acceptance");
const RUNS_DIR = join(ACCEPTANCE_DIR, "runs");
const CURRENT_RUN_PATH = join(RUNS_DIR, "current");
const TEMP_PREFIX = "lukurauha-ux-site-";
const PROFILE_NAME_PATTERN = /^[a-z][a-z0-9-]*$/;
const BOOK_FILE_PATTERN = /^[a-z0-9][a-z0-9-]*\.(md|txt)$/;
const RUN_ID_PATTERN = /^\d{8}T\d{6}-[a-f0-9]{6}$/;
const PARAGRAPH_BREAK = /\n\s*\n/;
const FIRST_HEADING = /^#\s+(.+)$/m;
const BOOK_EXTENSION = /\.(md|txt)$/;
const MARKDOWN_CONVERTER_MODULE = "emdash/client";
const DEVICES = {
	phone: { width: 390, height: 844 },
	desktop: { width: 1280, height: 800 },
};

const TARGETS = {
	shelf: {
		appDir: join(ROOT, "demos", "shelf"),
		buildMarkers: [join(ROOT, "packages", "shelf", "dist", "index.js")],
		readyPath: "/_emdash/api/setup/status",
		startupTimeoutMs: 120_000,
		usesTempDatabase: true,
	},
	docs: {
		appDir: join(ROOT, "sites", "docs"),
		buildMarkers: [],
		readyPath: "/",
		startupTimeoutMs: 120_000,
		usesTempDatabase: false,
	},
};

function usage() {
	process.stdout.write(`Usage:
  pnpm ux:site:start -- --profile <name> [--device <phone|desktop>]
  pnpm ux:site:status
  pnpm ux:site:stop [-- <run-id>]

Profiles live in acceptance/sites/. Default device: phone.
`);
}

function parseStartOptions(args) {
	const options = { profile: "", device: "phone" };
	for (let index = 0; index < args.length; index++) {
		const arg = args[index];
		if (arg === "--profile" || arg === "--device") {
			const value = args[index + 1];
			if (!value) throw new Error(`${arg} requires a value`);
			options[arg.slice(2)] = value;
			index++;
			continue;
		}
		throw new Error(`Unknown option: ${arg}`);
	}
	if (!options.profile) throw new Error("--profile is required");
	if (!(options.device in DEVICES)) throw new Error(`Unknown device: ${options.device}`);
	return options;
}

function runPath(runId) {
	if (!RUN_ID_PATTERN.test(runId)) throw new Error(`Invalid run id: ${runId}`);
	return join(RUNS_DIR, runId, "run.json");
}

function readRun(runId) {
	const path = runPath(runId);
	if (!existsSync(path)) throw new Error(`Acceptance run not found: ${runId}`);
	return JSON.parse(readFileSync(path, "utf8"));
}

function writeRun(run) {
	writeFileSync(runPath(run.id), `${JSON.stringify(run, null, 2)}\n`);
}

function currentRunId() {
	if (!existsSync(CURRENT_RUN_PATH)) return undefined;
	return readFileSync(CURRENT_RUN_PATH, "utf8").trim() || undefined;
}

function processIsAlive(pid) {
	try {
		process.kill(pid, 0);
		return true;
	} catch (error) {
		return Boolean(error && typeof error === "object" && error.code === "EPERM");
	}
}

function processCommand(pid) {
	try {
		return execFileSync("ps", ["-p", String(pid), "-o", "command="], { encoding: "utf8" }).trim();
	} catch {
		return "";
	}
}

async function terminateRunProcess(run) {
	if (!processIsAlive(run.pid)) return;
	const command = processCommand(run.pid);
	if (!command.includes("astro") || !command.includes(String(run.port))) {
		throw new Error(`Refusing to stop PID ${run.pid}: it is not the recorded Astro process`);
	}
	process.kill(-run.pid, "SIGTERM");
	const deadline = Date.now() + 10_000;
	while (processIsAlive(run.pid) && Date.now() < deadline) {
		await new Promise((resolveDelay) => setTimeout(resolveDelay, 200));
	}
	if (processIsAlive(run.pid)) process.kill(-run.pid, "SIGKILL");
}

function cleanTempDirectory(path) {
	if (!path || !existsSync(path)) return;
	const resolvedPath = realpathSync(path);
	if (!resolvedPath.startsWith(join(realpathSync(tmpdir()), TEMP_PREFIX))) {
		throw new Error(`Refusing to remove unexpected temporary path: ${path}`);
	}
	rmSync(resolvedPath, { recursive: true, force: true });
}

function removeCurrentPointer(runId) {
	if (currentRunId() === runId) unlinkSync(CURRENT_RUN_PATH);
}

async function stopRun(run, status = "stopped") {
	await terminateRunProcess(run);
	cleanTempDirectory(run.tempDataDir);
	run.status = status;
	run.stoppedAt = new Date().toISOString();
	writeRun(run);
	removeCurrentPointer(run.id);
}

function loadProfile(name) {
	if (!PROFILE_NAME_PATTERN.test(name)) throw new Error(`Invalid profile name: ${name}`);
	const path = join(ACCEPTANCE_DIR, "sites", `${name}.json`);
	if (!existsSync(path)) throw new Error(`Unknown site profile: ${name}`);
	const profile = JSON.parse(readFileSync(path, "utf8"));
	if (!profile.description || !(profile.target in TARGETS)) {
		throw new Error(`Invalid site profile: ${name}`);
	}
	if (
		typeof profile.startPath !== "string" ||
		!profile.startPath.startsWith("/") ||
		profile.startPath.startsWith("//")
	) {
		throw new Error(`Invalid startPath in site profile: ${name}`);
	}
	if (!["guest", "admin"].includes(profile.startAs ?? "guest")) {
		throw new Error(`Invalid startAs in site profile: ${name}`);
	}
	if (profile.locale !== undefined && !["en", "ja", "fr"].includes(profile.locale)) {
		throw new Error(`Invalid locale in site profile: ${name}`);
	}
	for (const book of profile.books ?? []) {
		if (!BOOK_FILE_PATTERN.test(book.file ?? ""))
			throw new Error(`Invalid book file: ${book.file}`);
		if (!["draft", "published"].includes(book.status)) {
			throw new Error(`Invalid book status: ${book.status}`);
		}
	}
	return profile;
}

function ensureBuilt(target) {
	if (target.buildMarkers.every((path) => existsSync(path))) return;
	process.stdout.write("Building packages...\n");
	execFileSync("pnpm", ["build:packages"], { cwd: ROOT, stdio: "inherit", timeout: 180_000 });
}

function availablePort() {
	return new Promise((resolvePort, reject) => {
		const server = createServer();
		server.once("error", reject);
		server.listen(0, "127.0.0.1", () => {
			const address = server.address();
			if (!address || typeof address === "string") {
				server.close();
				reject(new Error("Could not allocate a local port"));
				return;
			}
			server.close((error) => (error ? reject(error) : resolvePort(address.port)));
		});
	});
}

async function waitForOk(url, pid, timeoutMs, headers) {
	const startedAt = Date.now();
	let lastStatus = 0;
	while (Date.now() - startedAt < timeoutMs) {
		if (!processIsAlive(pid)) throw new Error("Astro exited before the site became ready");
		try {
			const response = await fetch(url, { headers, signal: AbortSignal.timeout(5000) });
			if (response.ok) return response;
			lastStatus = response.status;
		} catch {}
		await new Promise((resolveDelay) => setTimeout(resolveDelay, 500));
	}
	throw new Error(`${url} did not become ready within ${timeoutMs}ms (last ${lastStatus})`);
}

function newRunId() {
	const timestamp = new Date().toISOString().replaceAll(/[-:]/g, "").slice(0, 15);
	return `${timestamp}-${randomBytes(3).toString("hex")}`;
}

function gitRevision() {
	return execFileSync("git", ["rev-parse", "HEAD"], { cwd: ROOT, encoding: "utf8" }).trim();
}

async function loadMarkdownConverter(appDir) {
	const require = createRequire(join(appDir, "package.json"));
	const client = await import(pathToFileURL(require.resolve(MARKDOWN_CONVERTER_MODULE)).href);
	return client.markdownToPortableText;
}

function bookContent(source, file, markdownToPortableText) {
	if (file.endsWith(".md")) return markdownToPortableText(source);
	return source
		.split(PARAGRAPH_BREAK)
		.map((text) => text.trim())
		.filter(Boolean)
		.map((text, index) => ({
			_type: "block",
			_key: `p${index}`,
			style: "normal",
			markDefs: [],
			children: [{ _type: "span", _key: `s${index}`, text, marks: [] }],
		}));
}

function bookTitle(source, file) {
	const heading = source.match(FIRST_HEADING);
	return heading ? heading[1].trim() : file.replace(BOOK_EXTENSION, "");
}

async function seedBooks(run, profile, target) {
	const books = profile.books ?? [];
	if (books.length === 0) return [];
	const markdownToPortableText = await loadMarkdownConverter(target.appDir);
	const headers = {
		Authorization: `Bearer ${run.token}`,
		"Content-Type": "application/json",
		"X-EmDash-Request": "1",
	};
	const seeded = [];
	for (const book of books) {
		const source = readFileSync(join(ACCEPTANCE_DIR, "books", book.file), "utf8");
		const title = book.title ?? bookTitle(source, book.file);
		const create = await fetch(`${run.baseUrl}/_emdash/api/content/books`, {
			method: "POST",
			headers,
			body: JSON.stringify({
				status: "draft",
				...(book.slug ? { slug: book.slug } : {}),
				data: { title, content: bookContent(source, book.file, markdownToPortableText) },
			}),
		});
		const created = await create.json().catch(() => null);
		const id = created?.data?.item?.id;
		if (!create.ok || !id) {
			throw new Error(`Could not seed ${book.file} (${create.status})`);
		}
		if (book.status === "published") {
			const publish = await fetch(`${run.baseUrl}/_emdash/api/content/books/${id}/publish`, {
				method: "POST",
				headers,
			});
			if (!publish.ok) throw new Error(`Could not publish ${book.file} (${publish.status})`);
		}
		seeded.push({ file: book.file, id, slug: created.data.item.slug, title, status: book.status });
	}
	return seeded;
}

async function startSite(args) {
	mkdirSync(RUNS_DIR, { recursive: true });
	const existingRunId = currentRunId();
	if (existingRunId) {
		const existingRun = readRun(existingRunId);
		if (processIsAlive(existingRun.pid)) {
			throw new Error(`Acceptance run ${existingRun.id} is still active. Stop it first.`);
		}
		existingRun.status = "stale";
		existingRun.stoppedAt = new Date().toISOString();
		writeRun(existingRun);
		removeCurrentPointer(existingRun.id);
	}

	const options = parseStartOptions(args);
	const profile = loadProfile(options.profile);
	const target = TARGETS[profile.target];
	ensureBuilt(target);

	const runId = newRunId();
	const runDir = join(RUNS_DIR, runId);
	mkdirSync(runDir, { recursive: true });
	const tempDataDir = target.usesTempDatabase
		? mkdtempSync(join(tmpdir(), TEMP_PREFIX))
		: undefined;
	const port = await availablePort();
	const baseUrl = `http://127.0.0.1:${port}`;
	const logPath = join(runDir, "server.log");
	const log = openSync(logPath, "a");
	const child = spawn(
		join(target.appDir, "node_modules", ".bin", "astro"),
		["dev", "--ignore-lock", "--host", "127.0.0.1", "--port", String(port)],
		{
			cwd: target.appDir,
			detached: true,
			stdio: ["ignore", log, log],
			env: {
				...process.env,
				...(tempDataDir ? { SHELF_DB_URL: `file:${join(tempDataDir, "shelf.db")}` } : {}),
				SHELF_DEFAULT_LOCALE: profile.locale ?? "en",
			},
		},
	);
	child.unref();
	if (!child.pid) throw new Error("Could not start Astro");

	const run = {
		id: runId,
		status: "starting",
		startedAt: new Date().toISOString(),
		gitRevision: gitRevision(),
		profile: options.profile,
		profileDescription: profile.description,
		target: profile.target,
		device: options.device,
		viewport: DEVICES[options.device],
		locale: profile.locale ?? "en",
		startAs: profile.startAs ?? "guest",
		pid: child.pid,
		port,
		baseUrl,
		appDir: target.appDir,
		tempDataDir,
		logPath,
	};
	writeRun(run);
	writeFileSync(CURRENT_RUN_PATH, `${runId}\n`);

	try {
		await waitForOk(`${baseUrl}${target.readyPath}`, run.pid, target.startupTimeoutMs);
		if (profile.target === "shelf") {
			const setupUrl = new URL("/_emdash/api/setup/dev-bypass", baseUrl);
			setupUrl.searchParams.set("token", "1");
			const setupResponse = await fetch(setupUrl, { signal: AbortSignal.timeout(60_000) });
			if (!setupResponse.ok) throw new Error(`Dev bypass failed (${setupResponse.status})`);
			run.token = (await setupResponse.json())?.data?.token;
			if (!run.token) throw new Error("Dev bypass did not return an API token");
			await waitForOk(`${baseUrl}/_emdash/api/content/books?limit=1`, run.pid, 60_000, {
				Authorization: `Bearer ${run.token}`,
			});
			run.books = await seedBooks(run, profile, target);
		}
		const startUrl = new URL(profile.startPath, baseUrl);
		if (run.startAs === "admin") {
			const authUrl = new URL("/_emdash/api/setup/dev-bypass", baseUrl);
			authUrl.searchParams.set("redirect", profile.startPath);
			run.startUrl = authUrl.toString();
		} else {
			run.startUrl = startUrl.toString();
		}
		run.status = "ready";
		run.readyAt = new Date().toISOString();
		writeRun(run);
	} catch (error) {
		run.error = error instanceof Error ? error.message : String(error);
		await stopRun(run, "failed");
		throw error;
	}

	process.stdout.write(`Acceptance site ready.

Run:       ${run.id}
Profile:   ${run.profile} (${run.target})
Device:    ${run.device} ${run.viewport.width}x${run.viewport.height}
Locale:    ${run.locale}
Start as:  ${run.startAs}
Start URL: ${run.startUrl}
Run data:  ${runPath(run.id)}
Server log:${run.logPath}

Stop it with:
  pnpm ux:site:stop -- ${run.id}
`);
}

async function stopSite(args) {
	const requestedRunId = args[0];
	if (args.length > 1) throw new Error("Stop accepts at most one run id");
	const activeRunId = currentRunId();
	if (!activeRunId) throw new Error("No active acceptance run was found");
	if (requestedRunId && requestedRunId !== activeRunId) {
		throw new Error(`Run ${requestedRunId} is not active. The active run is ${activeRunId}.`);
	}
	const run = readRun(activeRunId);
	await stopRun(run);
	process.stdout.write(
		`Stopped acceptance run ${run.id}. Artifacts remain in ${join(RUNS_DIR, run.id)}\n`,
	);
}

function siteStatus() {
	const runId = currentRunId();
	if (!runId) {
		process.stdout.write("No acceptance site is active.\n");
		return;
	}
	const { token: _token, ...status } = readRun(runId);
	process.stdout.write(
		`${JSON.stringify({ ...status, alive: processIsAlive(status.pid) }, null, 2)}\n`,
	);
}

async function main() {
	const [command = "help", ...args] = process.argv.slice(2).filter((arg) => arg !== "--");
	if (command === "start" && args.some((arg) => ["--help", "-h"].includes(arg))) usage();
	else if (command === "start") await startSite(args);
	else if (command === "stop") await stopSite(args);
	else if (command === "status") siteStatus();
	else if (["help", "--help", "-h"].includes(command)) usage();
	else throw new Error(`Unknown command: ${command}`);
}

main().catch((error) => {
	process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
	process.exitCode = 1;
});
