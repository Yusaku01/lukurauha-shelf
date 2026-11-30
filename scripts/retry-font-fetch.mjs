// Runs a command and retries it when it fails on an Astro font download.
// Astro's fonts API fetches every Google Fonts file at build time with no retry,
// so a single dropped request fails the build. Other failures are not retried.
// Usage: node scripts/retry-font-fetch.mjs <command> [args...]
import { spawn } from "node:child_process";

const MAX_ATTEMPTS = 3;
const MARKER = "CannotFetchFontFile";
const [command, ...args] = process.argv.slice(2);

if (!command) {
	console.error("Usage: node scripts/retry-font-fetch.mjs <command> [args...]");
	process.exit(2);
}

function run() {
	return new Promise((resolve) => {
		let sawFontError = false;
		const child = spawn(command, args, { stdio: ["inherit", "pipe", "pipe"] });
		for (const [stream, out] of [
			[child.stdout, process.stdout],
			[child.stderr, process.stderr],
		]) {
			stream.on("data", (chunk) => {
				if (chunk.includes(MARKER)) sawFontError = true;
				out.write(chunk);
			});
		}
		child.on("close", (code) => resolve({ code: code ?? 1, sawFontError }));
	});
}

for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
	const { code, sawFontError } = await run();
	if (code === 0) process.exit(0);
	if (!sawFontError || attempt === MAX_ATTEMPTS) process.exit(code);
	// Fonts fetched before the failure stay in Astro's cache, so each retry needs fewer requests.
	console.log(`::warning::A font download failed; retrying (${attempt + 1}/${MAX_ATTEMPTS}).`);
}
