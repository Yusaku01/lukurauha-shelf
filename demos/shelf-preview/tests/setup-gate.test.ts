import { describe, expect, it } from "vitest";

import { SETUP_KEY_COOKIE, SETUP_KEY_PARAM, setupGate } from "../src/setup-gate";

const KEY = "correct horse battery staple";
const env = { PREVIEW_SETUP_KEY: ` ${KEY} ` };
const ORIGIN = "https://lukurauha-shelf-preview.example.workers.dev";

function request(path: string, init: { method?: string; cookie?: string } = {}): Request {
	return new Request(`${ORIGIN}${path}`, {
		method: init.method ?? "GET",
		headers: init.cookie ? { Cookie: init.cookie } : {},
	});
}

const keyCookie = `${SETUP_KEY_COOKIE}=${encodeURIComponent(KEY)}`;

describe("setup gate", () => {
	it("leaves reading, sign-in, and the setup status check alone", async () => {
		expect(await setupGate(request("/"), env)).toBeNull();
		expect(await setupGate(request("/read/some-book/"), env)).toBeNull();
		expect(await setupGate(request("/_emdash/admin/setup"), env)).toBeNull();
		expect(
			await setupGate(request("/_emdash/api/auth/passkey/options", { method: "POST" }), env),
		).toBeNull();
		expect(await setupGate(request("/_emdash/api/setup/status"), env)).toBeNull();
	});

	it("hides every setup action from a visitor without the key", async () => {
		for (const path of [
			"/_emdash/api/setup",
			"/_emdash/api/setup/admin",
			"/_emdash/api/setup/admin/verify",
			"/_EMDASH/api//setup/admin/",
			"/_emdash/api/%73etup/admin",
		]) {
			expect((await setupGate(request(path, { method: "POST" }), env))?.status).toBe(404);
		}
		expect((await setupGate(request("/_emdash/api/setup/dev-bypass"), env))?.status).toBe(404);
	});

	it("rejects a wrong key and stays closed when no key is configured", async () => {
		const wrong = `${SETUP_KEY_COOKIE}=nope`;
		expect(
			(await setupGate(request("/_emdash/api/setup/admin", { method: "POST", cookie: wrong }), env))
				?.status,
		).toBe(404);
		expect(
			(
				await setupGate(
					request("/_emdash/api/setup/admin", { method: "POST", cookie: keyCookie }),
					{},
				)
			)?.status,
		).toBe(404);
		expect(
			(await setupGate(request(`/_emdash/admin/setup?${SETUP_KEY_PARAM}=nope`), env))?.status,
		).toBe(404);
		expect((await setupGate(request(`/_emdash/admin/setup?${SETUP_KEY_PARAM}=`), {}))?.status).toBe(
			404,
		);
	});

	it("lets the key holder through setup after opening the setup link", async () => {
		const opened = await setupGate(
			request(`/_emdash/admin/setup?${SETUP_KEY_PARAM}=${encodeURIComponent(KEY)}&step=admin`),
			env,
		);
		expect(opened?.status).toBe(303);
		expect(opened?.headers.get("Location")).toBe("/_emdash/admin/setup?step=admin");
		const cookie = opened?.headers.get("Set-Cookie") ?? "";
		expect(cookie).toContain(keyCookie);
		expect(cookie).toContain("HttpOnly");
		expect(cookie).toContain("Secure");
		expect(cookie).toContain("SameSite=Strict");
		expect(cookie).toContain("Path=/_emdash");

		expect(
			await setupGate(
				request("/_emdash/api/setup/admin", { method: "POST", cookie: `other=1; ${keyCookie}` }),
				env,
			),
		).toBeNull();
		expect(
			await setupGate(request("/_emdash/api/setup", { method: "POST", cookie: keyCookie }), env),
		).toBeNull();
	});
});
