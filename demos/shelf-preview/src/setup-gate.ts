export interface SetupGateEnv {
	PREVIEW_SETUP_KEY?: string;
}

export const SETUP_KEY_PARAM = "setup_key";
export const SETUP_KEY_COOKIE = "shelf_preview_setup";

const SETUP_PAGE = "/_emdash/admin/setup";
const SETUP_API = "/_emdash/api/setup";
const REPEATED_SLASHES = /\/{2,}/g;
const TRAILING_SLASH = /\/$/;
const SETUP_STATUS = "/_emdash/api/setup/status";

export async function setupGate(request: Request, env: SetupGateEnv): Promise<Response | null> {
	const url = new URL(request.url);
	const path = normalizePath(url.pathname);
	const expected = env.PREVIEW_SETUP_KEY?.trim() ?? "";

	if (isUnder(path, SETUP_PAGE) && url.searchParams.has(SETUP_KEY_PARAM)) {
		const offered = url.searchParams.get(SETUP_KEY_PARAM) ?? "";
		if (!(await keysMatch(offered, expected))) return notFound();
		url.searchParams.delete(SETUP_KEY_PARAM);
		return new Response(null, {
			status: 303,
			headers: {
				Location: `${url.pathname}${url.search}`,
				"Set-Cookie": `${SETUP_KEY_COOKIE}=${encodeURIComponent(offered)}; Path=/_emdash; Max-Age=3600; HttpOnly; Secure; SameSite=Strict`,
				"Cache-Control": "no-store",
				"Referrer-Policy": "no-referrer",
			},
		});
	}

	if (!isUnder(path, SETUP_API) || path === SETUP_STATUS) return null;
	if (await keysMatch(readCookie(request, SETUP_KEY_COOKIE), expected)) return null;
	return notFound();
}

function isUnder(path: string, prefix: string): boolean {
	return path === prefix || path.startsWith(`${prefix}/`);
}

function normalizePath(pathname: string): string {
	let path = pathname;
	try {
		path = decodeURIComponent(pathname);
	} catch {
		return SETUP_API;
	}
	return path.replace(REPEATED_SLASHES, "/").replace(TRAILING_SLASH, "").toLowerCase();
}

function readCookie(request: Request, name: string): string {
	for (const part of (request.headers.get("Cookie") ?? "").split(";")) {
		const [key, ...rest] = part.trim().split("=");
		if (key === name) {
			try {
				return decodeURIComponent(rest.join("="));
			} catch {
				return "";
			}
		}
	}
	return "";
}

async function keysMatch(offered: string, expected: string): Promise<boolean> {
	if (!offered || !expected) return false;
	const [a, b] = await Promise.all([digest(offered), digest(expected)]);
	let difference = 0;
	for (let i = 0; i < a.length; i += 1) difference |= (a[i] ?? 0) ^ (b[i] ?? 0);
	return difference === 0;
}

async function digest(value: string): Promise<Uint8Array> {
	return new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value)));
}

function notFound(): Response {
	return new Response("Not found", { status: 404, headers: { "Cache-Control": "no-store" } });
}
