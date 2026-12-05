# Isolated UI capture playbook

Capture real light-theme screens at `1440x810 @2x` (`2880x1620` PNG) against an isolated disposable SQLite database so unchanged pixels remain locked across crossfades and the `lukurauha-shelf` repository stays clean.

## 1. Isolation setup

Run every capture in a disposable temporary workspace outside the repository, for example `/tmp/lukurauha-<release>-capture/`:

1. Run `pnpm build:packages` in `lukurauha-shelf` first so `demos/shelf` picks up the latest `@lukurauha/shelf`.
2. Create `/tmp/lukurauha-<release>-capture/uploads` and symlink `demos/shelf/node_modules` into `/tmp/lukurauha-<release>-capture/node_modules` so the temp Astro config can resolve `@astrojs/node`, `emdash/astro`, `@lukurauha/shelf`, and `astro/config`.
3. Write a temporary `astro.config.mjs` inside `/tmp/lukurauha-<release>-capture/` pointing `sqlite({ url: ... })` and `local({ directory: ..., baseUrl: "/_emdash/api/media/file" })` at the temp directory.
4. Spawn `demos/shelf/node_modules/.bin/astro` with `cwd: DEMO_DIR` and pass `path.relative(DEMO_DIR, tempConfigPath)` to `--config`. Astro's config loader joins `--config` onto `--root` with `path.join` rather than `path.resolve`, so passing an absolute `/tmp/...` path causes `[ConfigNotFound]`.

## 2. EmDash seeding and pixel-locked state progression

- **Authenticate cleanly**: Visit `/_emdash/api/setup/dev-bypass?redirect=/` in Playwright to sign in. Signing in hides the public guest lede on `/` and displays contributor/editor header actions cleanly. For direct `fetch()` seeding calls, fetch `GET /_emdash/api/setup/dev-bypass?token=1` and pass `Authorization: Bearer ${token}` with `X-EmDash-Request: 1`.
- **Add custom collection fields**: `POST /_emdash/api/schema/collections/books/fields` with `{ slug, label, type }` (for example `{ slug: "author", label: "Author", type: "string" }` and `{ slug: "cover", label: "Cover", type: "image" }`).
- **Upload cover images**: Send `POST /_emdash/api/media` with `FormData` field `file` (`600x900` PNG, 2:3 ratio, text-free editorial art). Store `{ id: item.id, src: item.url, width: item.width ?? 600, height: item.height ?? 900, filename: item.filename, mimeType: item.mimeType, meta: { storageKey: item.storageKey } }` on the entry's cover field (`meta.storageKey` is required by EmDash's image rendering).
- **Preserve deterministic shelf order**: `listShelfBooks` orders books by `published_at: "desc"` with 1-second SQLite precision. Publish books in **reverse visual order** and pause at least `1150 ms` between publish calls.
- **Keep IDs locked across states**: Cloth cover colors are derived from book IDs. When capturing before/after progression on `/` (such as plain cloth -> author names -> uploaded covers), reuse the exact same SQLite database and book IDs — either toggle `lukurauhaShelf({ fields })` options via environment flags between Astro runs on the same DB, or update existing entries with `PATCH /_emdash/api/content/books/<id>`. Never wipe and re-seed between crossfade states.

## 3. Capture order and Playwright waiting rules

- **Capture all `/` shelf screenshots and shelf DOM coordinates before opening any book in `/read/<slug>/`**. Visiting `/read/<slug>/` writes a reading record (`markOpened`), causing later `/` loads to render the `Continue reading` hero above `.shelf` and shift shelf cards downward by roughly `400 px`.
- **Force light appearance**: Create contexts with `viewport: { width: 1440, height: 810 }`, `deviceScaleFactor: 2`, and `colorScheme: "light"`, and set `localStorage.setItem("lukurauha-theme", "light")` plus cookie `lukurauha-theme=light`.
- **Do not use `networkidle`**: Astro dev HMR and reader background progress fetches keep network connections active and trigger 30-second timeouts on `/read/<slug>/`. Wait for `[data-reader][data-state="ready"]` on reader pages, then wait for `document.fonts.ready`, image completion (`img.complete && img.naturalWidth > 0`), and two `requestAnimationFrame`s.
- **Compute centers explicitly**: `DOMRect.toJSON()` defines its own `x` and `y` properties (`left` and `top`). Never write `{ x: center, y: center, ...rect }`, because spreading `rect` overwrites `x` and `y`. Compute `cx` and `cy` explicitly or spread `rect` first.

## 4. Reference capture skeleton

Copy and adapt both files into `/tmp/lukurauha-<release>-capture/`.

### `/tmp/lukurauha-<release>-capture/astro.config.mjs`

```js
import node from "@astrojs/node";
import react from "@astrojs/react";
import lukurauhaShelf, { shelfPlugin } from "@lukurauha/shelf";
import { defineConfig } from "astro/config";
import emdash, { local } from "emdash/astro";
import { sqlite } from "emdash/db";

const captureDir = process.env.PROMO_CAPTURE_DIR;

const fields = {
	...(process.env.SHELF_SHOW_AUTHOR === "1" ? { author: "author" } : {}),
	...(process.env.SHELF_SHOW_COVER === "1" ? { cover: "cover" } : {}),
};

export default defineConfig({
	output: "server",
	adapter: node({ mode: "standalone" }),
	trailingSlash: "ignore",
	i18n: {
		defaultLocale: "en",
		locales: ["en", "ja", "fr"],
		routing: { prefixDefaultLocale: false },
	},
	integrations: [
		react(),
		emdash({
			database: sqlite({ url: `file:${captureDir}/shelf.db` }),
			storage: local({
				directory: `${captureDir}/uploads`,
				baseUrl: "/_emdash/api/media/file",
			}),
			plugins: [shelfPlugin()],
			toolbar: false,
		}),
		lukurauhaShelf({
			defaultLocale: "en",
			...(Object.keys(fields).length > 0 ? { fields } : {}),
		}),
	],
	devToolbar: { enabled: false },
});
```

### `/tmp/lukurauha-<release>-capture/capture.mjs`

```js
import { spawn } from "node:child_process";
import { mkdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { createServer } from "node:net";
import { join, relative, resolve as resolvePath } from "node:path";

const REPO_ROOT = resolvePath(process.env.SHELF_REPO_ROOT ?? ".");
const DEMO_DIR = join(REPO_ROOT, "demos/shelf");
const PROMO_DIR = resolvePath(
	process.env.PROMO_DIR ?? join(REPO_ROOT, "..", "lukurauha-shelf-promo"),
);
const CAPTURE_DIR = "/tmp/lukurauha-promo-capture";
const CONFIG_PATH = join(CAPTURE_DIR, "astro.config.mjs");
const COVERS_DIR = join(PROMO_DIR, "assets/covers");
const OUT_DIR = join(PROMO_DIR, "assets/ui");
const COORDS_PATH = join(PROMO_DIR, "coords.json");

const require = createRequire(join(REPO_ROOT, "package.json"));
const { chromium } = require("@playwright/test");

mkdirSync(join(CAPTURE_DIR, "uploads"), { recursive: true });
mkdirSync(OUT_DIR, { recursive: true });
try {
	symlinkSync(join(DEMO_DIR, "node_modules"), join(CAPTURE_DIR, "node_modules"));
} catch {}

function availablePort() {
	return new Promise((resolve, reject) => {
		const server = createServer();
		server.once("error", reject);
		server.listen(0, "127.0.0.1", () => {
			const addr = server.address();
			if (!addr || typeof addr === "string") {
				server.close();
				reject(new Error("Failed to allocate port"));
				return;
			}
			server.close((err) => (err ? reject(err) : resolve(addr.port)));
		});
	});
}

async function waitForOk(url, child, timeoutMs = 120_000, headers = {}) {
	const start = Date.now();
	while (Date.now() - start < timeoutMs) {
		if (child && child.exitCode !== null) {
			throw new Error(`Astro exited early with code ${child.exitCode}`);
		}
		try {
			const res = await fetch(url, { headers, signal: AbortSignal.timeout(5000) });
			if (res.ok) return res;
		} catch {}
		await new Promise((r) => setTimeout(r, 400));
	}
	throw new Error(`Timed out waiting for ${url}`);
}

async function startAstro(envOverrides = {}) {
	const port = await availablePort();
	const baseUrl = `http://127.0.0.1:${port}`;
	const child = spawn(
		join(DEMO_DIR, "node_modules/.bin/astro"),
		[
			"--root",
			DEMO_DIR,
			"--config",
			relative(DEMO_DIR, CONFIG_PATH),
			"dev",
			"--ignore-lock",
			"--host",
			"127.0.0.1",
			"--port",
			String(port),
		],
		{
			cwd: DEMO_DIR,
			stdio: ["ignore", "pipe", "pipe"],
			env: { ...process.env, PROMO_CAPTURE_DIR: CAPTURE_DIR, ...envOverrides },
		},
	);
	let logs = "";
	child.stdout.on("data", (d) => {
		logs += d.toString();
	});
	child.stderr.on("data", (d) => {
		logs += d.toString();
	});
	try {
		await waitForOk(`${baseUrl}/_emdash/api/setup/status`, child);
		return { port, baseUrl, child, getLogs: () => logs };
	} catch (err) {
		child.kill("SIGTERM");
		throw new Error(`${err.message}\n${logs}`);
	}
}

async function stopAstro(server) {
	if (!server || server.child.exitCode !== null) return;
	server.child.kill("SIGTERM");
	await new Promise((resolve) => {
		const timer = setTimeout(() => {
			if (server.child.exitCode === null) server.child.kill("SIGKILL");
			resolve();
		}, 5000);
		server.child.once("exit", () => {
			clearTimeout(timer);
			resolve();
		});
	});
}

function toPortableText(paragraphs) {
	return paragraphs.map((text, index) => ({
		_type: "block",
		_key: `b${index}`,
		style: "normal",
		markDefs: [],
		children: [{ _type: "span", _key: `s${index}`, text, marks: [] }],
	}));
}

async function addField(baseUrl, headers, field) {
	const res = await fetch(`${baseUrl}/_emdash/api/schema/collections/books/fields`, {
		method: "POST",
		headers,
		body: JSON.stringify(field),
	});
	if (!res.ok) {
		throw new Error(`Failed creating field ${field.slug}: ${res.status} ${await res.text()}`);
	}
}

async function uploadCover(baseUrl, token, filename) {
	const bytes = readFileSync(join(COVERS_DIR, filename));
	const form = new FormData();
	form.append("file", new Blob([bytes], { type: "image/png" }), filename);
	form.append("alt", filename);
	const res = await fetch(`${baseUrl}/_emdash/api/media`, {
		method: "POST",
		headers: {
			Authorization: `Bearer ${token}`,
			"X-EmDash-Request": "1",
		},
		body: form,
	});
	const json = await res.json();
	if (!res.ok || !json?.data?.item?.id) {
		throw new Error(`Upload failed for ${filename}: ${res.status} ${JSON.stringify(json)}`);
	}
	const item = json.data.item;
	return {
		id: item.id,
		src: item.url,
		width: item.width ?? 600,
		height: item.height ?? 900,
		filename: item.filename,
		mimeType: item.mimeType,
		meta: { storageKey: item.storageKey },
	};
}

async function createPublishedBook(baseUrl, headers, book) {
	const createRes = await fetch(`${baseUrl}/_emdash/api/content/books`, {
		method: "POST",
		headers,
		body: JSON.stringify({
			status: "draft",
			slug: book.slug,
			data: {
				title: book.title,
				content: toPortableText(book.paragraphs),
				...(book.author ? { author: book.author } : {}),
				...(book.cover ? { cover: book.cover } : {}),
			},
		}),
	});
	const createJson = await createRes.json();
	const id = createJson?.data?.item?.id;
	if (!createRes.ok || !id) {
		throw new Error(
			`Create failed for ${book.slug}: ${createRes.status} ${JSON.stringify(createJson)}`,
		);
	}
	const pubRes = await fetch(`${baseUrl}/_emdash/api/content/books/${id}/publish`, {
		method: "POST",
		headers,
	});
	if (!pubRes.ok) {
		throw new Error(`Publish failed for ${book.slug}: ${pubRes.status} ${await pubRes.text()}`);
	}
	return id;
}

async function patchBook(baseUrl, headers, id, data) {
	const res = await fetch(`${baseUrl}/_emdash/api/content/books/${id}`, {
		method: "PATCH",
		headers,
		body: JSON.stringify({ data }),
	});
	if (!res.ok) {
		throw new Error(`Patch failed for ${id}: ${res.status} ${await res.text()}`);
	}
}

async function waitStable(page) {
	await page.evaluate(async () => {
		await document.fonts.ready;
		const imgs = Array.from(document.querySelectorAll("img"));
		await Promise.all(
			imgs.map((img) =>
				img.complete && img.naturalWidth > 0
					? Promise.resolve()
					: new Promise((resolve) => {
							img.addEventListener("load", resolve, { once: true });
							img.addEventListener("error", resolve, { once: true });
						}),
			),
		);
		await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
	});
}

function centerOf(rect) {
	return {
		left: rect.left,
		top: rect.top,
		width: rect.width,
		height: rect.height,
		cx: Math.round((rect.left + rect.width / 2) * 10) / 10,
		cy: Math.round((rect.top + rect.height / 2) * 10) / 10,
	};
}

async function openAuthedPage(browser, baseUrl, locale = "en") {
	const context = await browser.newContext({
		viewport: { width: 1440, height: 810 },
		deviceScaleFactor: 2,
		colorScheme: "light",
	});
	await context.addCookies([
		{ name: "lukurauha-locale", value: locale, url: baseUrl },
		{ name: "emdash-locale", value: locale, url: baseUrl },
		{ name: "lukurauha-theme", value: "light", url: baseUrl },
	]);
	const page = await context.newPage();
	await page.goto(`${baseUrl}/_emdash/api/setup/dev-bypass?redirect=/`);
	await page.waitForURL((u) => u.pathname === "/");
	await page.evaluate(() => localStorage.setItem("lukurauha-theme", "light"));
	await page.reload();
	await waitStable(page);
	return { context, page };
}

async function main() {
	const browser = await chromium.launch({ headless: true });
	const coords = {};
	let server = null;
	try {
		server = await startAstro({ SHELF_SHOW_AUTHOR: "1", SHELF_SHOW_COVER: "1" });
		const bypass = await fetch(`${server.baseUrl}/_emdash/api/setup/dev-bypass?token=1`);
		const { data } = await bypass.json();
		const headers = {
			Authorization: `Bearer ${data.token}`,
			"Content-Type": "application/json",
			"X-EmDash-Request": "1",
		};

		await addField(server.baseUrl, headers, { slug: "author", label: "Author", type: "string" });
		await addField(server.baseUrl, headers, { slug: "cover", label: "Cover", type: "image" });
		const cover = await uploadCover(server.baseUrl, data.token, "cover-les-miserables.png");
		const bookId = await createPublishedBook(server.baseUrl, headers, {
			slug: "les-miserables",
			title: "Les Misérables",
			author: "Victor Hugo",
			cover,
			paragraphs: ["En 1815, M. Charles-François-Bienvenu Myriel était évêque de Digne."],
		});
		await patchBook(server.baseUrl, headers, bookId, { author: "Victor Hugo" });

		const { context, page } = await openAuthedPage(browser, server.baseUrl, "en");
		coords.firstCover = centerOf(
			await page
				.locator(".shelf-book .cover")
				.first()
				.evaluate((el) => el.getBoundingClientRect().toJSON()),
		);
		await page.screenshot({ path: join(OUT_DIR, "s01-shelf.png") });
		await context.close();
		writeFileSync(COORDS_PATH, JSON.stringify(coords, null, 2));
	} finally {
		await stopAstro(server);
		await browser.close();
		rmSync(CAPTURE_DIR, { recursive: true, force: true });
	}
}

main().catch((err) => {
	console.error(err);
	process.exit(1);
});
```

## 5. Book content, covers, and cleanup

- **Public-domain titles only**: Use open-domain classics such as _Les Misérables_ (Victor Hugo), _Pride and Prejudice_ (Jane Austen), _Metamorphosis_ (Franz Kafka), and _Walden_ (Henry David Thoreau), with substantial opening paragraphs so the two-page reader fills both columns naturally.
- **Text-free editorial cover art**: Generate 2:3 (`600x900`) PNG cover illustrations without overlaid typography (cloth-like muted tones that harmonize with `#ecede6`, `#f7f5ee`, and `#1e2b27`) so AI-generated lettering never appears inside book covers. Keep at least one cloth cover without custom artwork whenever demonstrating side-by-side fallback behavior.
- **Inspect captures before animating**: Read every captured screenshot PNG with `read_file` to verify fonts loaded, images rendered at full resolution, copy is crisp, and nothing clips unexpectedly.
- **Clean up scratch directories safely**: Run `rm -rf /tmp/lukurauha-<release>-capture` (avoid shell globs that fail in `zsh` when a pattern matches zero files) and verify `git status --short` inside `lukurauha-shelf` shows zero untracked or dirty capture artifacts.
