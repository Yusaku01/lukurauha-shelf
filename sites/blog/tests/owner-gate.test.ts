import { generateKeyPairSync, sign } from "node:crypto";

import { describe, expect, it } from "vitest";

import { isOwnerOnlyPath, ownerGate } from "../src/owner-gate";

const TEAM = "lukurauha.cloudflareaccess.com";
const AUD = "blog-aud";
const OWNER = "owner@example.com";
const env = { ACCESS_TEAM_DOMAIN: TEAM, ACCESS_AUD: AUD, OWNER_EMAILS: ` ${OWNER.toUpperCase()} ` };

const { privateKey, publicKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
const jwk = { ...publicKey.export({ format: "jwk" }), kid: "k1" };
const keys = async () => [jwk];

function token(claims: Record<string, unknown>, kid = "k1"): string {
	const now = Math.floor(Date.now() / 1000);
	const header = Buffer.from(JSON.stringify({ alg: "RS256", kid })).toString("base64url");
	const payload = Buffer.from(
		JSON.stringify({ aud: [AUD], iss: `https://${TEAM}`, exp: now + 60, email: OWNER, ...claims }),
	).toString("base64url");
	const signature = sign("sha256", Buffer.from(`${header}.${payload}`), privateKey).toString(
		"base64url",
	);
	return `${header}.${payload}.${signature}`;
}

function request(path: string, jwt?: string): Request {
	return new Request(`https://shelf.lukurauha.me${path}`, {
		headers: jwt ? { "Cf-Access-Jwt-Assertion": jwt } : {},
	});
}

describe("owner gate", () => {
	it("keeps the blog and its media public", () => {
		expect(isOwnerOnlyPath("/blog/read/why-page-one-first/")).toBe(false);
		expect(isOwnerOnlyPath("/_emdash/api/media/file/abc.png")).toBe(false);
		expect(isOwnerOnlyPath("/_emdash/api/media/asset/1/a.png")).toBe(false);
	});

	it("treats every other EmDash path as owner-only, however it is spelled", () => {
		for (const path of [
			"/_emdash",
			"/_emdash/admin",
			"/_emdash/admin/setup",
			"/_emdash/api/auth/signup/request",
			"//_emdash//admin",
			"/_EMDASH/admin",
			"/%5Femdash/admin",
			"/_emdash/%E0%A4%A",
		]) {
			expect(isOwnerOnlyPath(path), path).toBe(true);
		}
	});

	it("lets the owner through with a valid Access token", async () => {
		expect(await ownerGate(request("/_emdash/admin", token({})), env, keys)).toBeNull();
	});

	it("hides the admin from everyone else", async () => {
		const cases = [
			request("/_emdash/admin"),
			request("/_emdash/admin", token({ email: "someone@example.com" })),
			request("/_emdash/admin", token({ aud: ["other-app"] })),
			request("/_emdash/admin", token({ iss: "https://evil.cloudflareaccess.com" })),
			request("/_emdash/admin", token({ exp: Math.floor(Date.now() / 1000) - 1 })),
			request("/_emdash/admin", token({}, "unknown-kid")),
			request("/_emdash/admin", `${token({}).slice(0, -4)}AAAA`),
		];
		for (const req of cases) {
			const response = await ownerGate(req, env, keys);
			expect(response?.status).toBe(404);
		}
	});

	it("fails closed when Access is not configured", async () => {
		const response = await ownerGate(request("/_emdash/admin", token({})), {}, keys);
		expect(response?.status).toBe(404);
	});

	it("leaves local development open", async () => {
		const local = new Request("http://localhost:4400/_emdash/admin");
		expect(await ownerGate(local, {}, keys)).toBeNull();
	});
});
