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
	console.log(`::warning::A font download failed; retrying (${attempt + 1}/${MAX_ATTEMPTS}).`);
}
