import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

import type { ResolvedShelfConfig } from "./options.js";

const VIRTUAL_PREFIX = "virtual:lukurauha-shelf/";
const RESOLVED_PREFIX = `\0${VIRTUAL_PREFIX}`;

function defaultComponent(filename: string) {
	return JSON.stringify(fileURLToPath(new URL(`../src/components/${filename}`, import.meta.url)));
}

export function vitePluginShelfVirtualModules(config: ResolvedShelfConfig, root: URL) {
	const rootPath = fileURLToPath(root);
	const resolveUserId = (specifier: string) =>
		JSON.stringify(specifier.startsWith(".") ? resolve(rootPath, specifier) : specifier);

	const componentModule = (override: string, fallback: string) =>
		`export { default } from ${override ? resolveUserId(override) : defaultComponent(fallback)};`;

	const modules: Record<string, string> = {
		"virtual:lukurauha-shelf/config": `export default ${JSON.stringify(config)};`,
		"virtual:lukurauha-shelf/user-css": config.customCss
			.map((id) => `import ${resolveUserId(id)};`)
			.join("\n"),
		"virtual:lukurauha-shelf/components/Header": componentModule(
			config.components.Header,
			"SiteHeader.astro",
		),
		"virtual:lukurauha-shelf/components/Footer": componentModule(
			config.components.Footer,
			"SiteFooter.astro",
		),
		"virtual:lukurauha-shelf/components/Logo": componentModule(
			config.components.Logo,
			"Logo.astro",
		),
		"virtual:lukurauha-shelf/components/Head": componentModule(
			config.components.Head,
			"Head.astro",
		),
	};

	return {
		name: "vite-plugin-lukurauha-shelf",
		resolveId(id: string): string | undefined {
			if (id in modules) return `\0${id}`;
			return undefined;
		},
		load(id: string): string | undefined {
			if (!id.startsWith(RESOLVED_PREFIX)) return undefined;
			const key = id.slice(1);
			return modules[key];
		},
	};
}
