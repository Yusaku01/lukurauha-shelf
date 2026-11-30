#!/usr/bin/env node
// Fails when a pull request changes what a published package ships but adds no changeset.
// Usage: node scripts/check-changeset.mjs <base-sha> <head-sha>
// Rules live in .changeset/README.md; keep the two in sync.
import { execFileSync } from "node:child_process";

const [base, head] = process.argv.slice(2);
if (!base || !head) {
	console.error("usage: check-changeset.mjs <base-sha> <head-sha>");
	process.exit(2);
}

const git = (...args) => execFileSync("git", args, { encoding: "utf8" });
const changed = git("diff", "--name-only", "--diff-filter=ACDMRT", `${base}...${head}`)
	.split("\n")
	.filter(Boolean);

const PACKAGES = ["packages/shelf", "packages/create-lukurauha-shelf"];
const NO_RELEASE = [
	/\/tests\//,
	/\.test\.[cm]?[jt]sx?$/,
	/\/(README|CHANGELOG)\.md$/,
	/\/docs\//, // generated from docs/ at pack time
	/\/vitest\.config\.[jt]s$/,
	/\/tsconfig(\.[\w-]+)?\.json$/,
];
// package.json keys that change what users install.
const RELEASE_KEYS = [
	"dependencies",
	"peerDependencies",
	"exports",
	"files",
	"bin",
	"engines",
	"main",
	"types",
];

function packageJsonNeedsRelease(path) {
	const read = (ref) => {
		try {
			return JSON.parse(git("show", `${ref}:${path}`));
		} catch {
			return {};
		}
	};
	const [before, after] = [read(base), read(head)];
	return RELEASE_KEYS.some((key) => JSON.stringify(before[key]) !== JSON.stringify(after[key]));
}

const needsRelease = changed.filter((path) => {
	if (!PACKAGES.some((pkg) => path.startsWith(`${pkg}/`))) return false;
	if (NO_RELEASE.some((pattern) => pattern.test(path))) return false;
	if (path.endsWith("/package.json")) return packageJsonNeedsRelease(path);
	return true;
});

const changesets = changed.filter(
	(path) =>
		path.startsWith(".changeset/") && path.endsWith(".md") && path !== ".changeset/README.md",
);

if (needsRelease.length === 0) {
	console.log("No published package changes; no changeset needed.");
	process.exit(0);
}
if (changesets.length > 0) {
	console.log(`Published package changes come with ${changesets.join(", ")}.`);
	process.exit(0);
}

console.error(
	[
		"These files change what a published package ships, but no changeset was added:",
		...needsRelease.map((path) => `  - ${path}`),
		"",
		"Add one with `pnpm changeset` (see .changeset/README.md),",
		"or add the `no-changeset` label if this change needs no release.",
	].join("\n"),
);
process.exit(1);
