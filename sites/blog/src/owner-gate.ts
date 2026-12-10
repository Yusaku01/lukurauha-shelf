export interface OwnerGateEnv {
	ACCESS_TEAM_DOMAIN?: string;
	ACCESS_AUD?: string;
	OWNER_EMAILS?: string;
}

type Jwk = JsonWebKey & { kid?: string };
type KeyFetcher = (teamDomain: string) => Promise<Jwk[]>;

const PUBLIC_EMDASH_PATHS = ["/_emdash/api/media/file/", "/_emdash/api/media/asset/"];
const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]"]);

export function isOwnerOnlyPath(pathname: string): boolean {
	const path = normalizePath(pathname);
	if (path !== "/_emdash" && !path.startsWith("/_emdash/")) return false;
	return !PUBLIC_EMDASH_PATHS.some((prefix) => path.startsWith(prefix));
}

function normalizePath(pathname: string): string {
	let path = pathname;
	try {
		path = decodeURIComponent(pathname);
	} catch {
		return "/_emdash";
	}
	return path.replace(/\/{2,}/g, "/").toLowerCase();
}

export async function ownerGate(
	request: Request,
	env: OwnerGateEnv,
	fetchKeys: KeyFetcher = fetchAccessKeys,
): Promise<Response | null> {
	const url = new URL(request.url);
	if (!isOwnerOnlyPath(url.pathname)) return null;
	if (LOCAL_HOSTS.has(url.hostname)) return null;
	const email = await verifiedAccessEmail(request, env, fetchKeys);
	const owners = parseOwners(env.OWNER_EMAILS);
	if (email && owners.has(email)) return null;
	return new Response("Not found", { status: 404, headers: { "Cache-Control": "no-store" } });
}

function parseOwners(value: string | undefined): Set<string> {
	return new Set(
		(value ?? "")
			.split(",")
			.map((entry) => entry.trim().toLowerCase())
			.filter(Boolean),
	);
}

async function verifiedAccessEmail(
	request: Request,
	env: OwnerGateEnv,
	fetchKeys: KeyFetcher,
): Promise<string | null> {
	const token = request.headers.get("Cf-Access-Jwt-Assertion");
	const teamDomain = env.ACCESS_TEAM_DOMAIN?.trim();
	const audience = env.ACCESS_AUD?.trim();
	if (!token || !teamDomain || !audience) return null;
	const [encodedHeader, encodedPayload, encodedSignature] = token.split(".");
	if (!encodedHeader || !encodedPayload || !encodedSignature) return null;
	try {
		const header = JSON.parse(decodeText(encodedHeader)) as { alg?: string; kid?: string };
		if (header.alg !== "RS256" || !header.kid) return null;
		const jwk = (await fetchKeys(teamDomain)).find((key) => key.kid === header.kid);
		if (!jwk) return null;
		const key = await crypto.subtle.importKey(
			"jwk",
			jwk,
			{ name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
			false,
			["verify"],
		);
		const valid = await crypto.subtle.verify(
			"RSASSA-PKCS1-v1_5",
			key,
			decodeBytes(encodedSignature),
			new TextEncoder().encode(`${encodedHeader}.${encodedPayload}`),
		);
		if (!valid) return null;
		const claims = JSON.parse(decodeText(encodedPayload)) as {
			aud?: string | string[];
			iss?: string;
			exp?: number;
			nbf?: number;
			email?: string;
		};
		const now = Math.floor(Date.now() / 1000);
		const audiences = Array.isArray(claims.aud) ? claims.aud : [claims.aud];
		if (!audiences.includes(audience)) return null;
		if (claims.iss !== `https://${teamDomain}`) return null;
		if (typeof claims.exp !== "number" || claims.exp <= now) return null;
		if (typeof claims.nbf === "number" && claims.nbf > now) return null;
		return claims.email?.toLowerCase() ?? null;
	} catch {
		return null;
	}
}

function decodeBytes(segment: string): Uint8Array<ArrayBuffer> {
	const base64 = segment.replace(/-/g, "+").replace(/_/g, "/");
	const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
	return Uint8Array.from(atob(padded), (char) => char.charCodeAt(0));
}

function decodeText(segment: string): string {
	return new TextDecoder().decode(decodeBytes(segment));
}

let cachedKeys: { teamDomain: string; keys: Jwk[]; expiresAt: number } | null = null;

async function fetchAccessKeys(teamDomain: string): Promise<Jwk[]> {
	if (cachedKeys && cachedKeys.teamDomain === teamDomain && cachedKeys.expiresAt > Date.now()) {
		return cachedKeys.keys;
	}
	const response = await fetch(`https://${teamDomain}/cdn-cgi/access/certs`);
	if (!response.ok) return [];
	const { keys } = await response.json<{ keys?: Jwk[] }>();
	cachedKeys = { teamDomain, keys: keys ?? [], expiresAt: Date.now() + 10 * 60 * 1000 };
	return cachedKeys.keys;
}
