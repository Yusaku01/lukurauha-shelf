import type { AstroIntegration } from "astro";
import { fontProviders } from "astro/config";

import { normalizeOptions, type ShelfFontVar, type ShelfOptions } from "./options.js";
import { vitePluginShelfVirtualModules } from "./virtual-modules.js";

export { shelfPlugin, PLUGIN_ID } from "./plugin.js";
export { MAX_SOURCE_BYTES } from "./lib/book/types.js";
export {
	normalizeOptions,
	type ResolvedShelfConfig,
	type ShelfComponentOverrides,
	type ShelfFieldsOptions,
	type ShelfFontVar,
	type ShelfLinksOptions,
	type ShelfLocale,
	type ShelfOptions,
} from "./options.js";

const DEFAULT_FONT_DEFS = [
	{
		provider: fontProviders.google(),
		name: "Literata",
		cssVariable: "--font-latin" as ShelfFontVar,
		weights: ["400 800"] as [string, ...string[]],
		subsets: ["latin", "latin-ext"] as [string, ...string[]],
		fallbacks: [] as string[],
	},
	{
		provider: fontProviders.google(),
		name: "Noto Sans JP",
		cssVariable: "--font-gothic" as ShelfFontVar,
		weights: ["300 700"] as [string, ...string[]],
		subsets: ["latin", "japanese"] as [string, ...string[]],
		// Astro takes family-wide metrics from the Japanese subset, so its generated Latin
		// fallback renders about twice as wide until the font loads. Plain system fonts are
		// much closer: Arial for Latin, then Japanese system fonts for kana and kanji.
		fallbacks: [
			"Arial",
			"Hiragino Sans",
			"Hiragino Kaku Gothic ProN",
			"Yu Gothic",
			"Meiryo",
			"sans-serif",
		],
		optimizedFallbacks: false,
	},
	{
		provider: fontProviders.google(),
		name: "Noto Serif JP",
		cssVariable: "--font-mincho" as ShelfFontVar,
		weights: ["400 800"] as [string, ...string[]],
		subsets: ["japanese"] as [string, ...string[]],
		// Same as Noto Sans JP: skip the metric-adjusted fallback.
		fallbacks: ["Hiragino Mincho ProN", "Yu Mincho", "YuMincho", "serif"],
		optimizedFallbacks: false,
	},
];

const VIRTUAL_TYPES_DECLARATION = `declare module "virtual:lukurauha-shelf/config" {
	const config: import("@lukurauha/shelf").ResolvedShelfConfig;
	export default config;
}
declare module "virtual:lukurauha-shelf/components/Header" {
	const Header: import("astro/runtime/server/index.js").AstroComponentFactory;
	export default Header;
}
declare module "virtual:lukurauha-shelf/components/Footer" {
	const Footer: import("astro/runtime/server/index.js").AstroComponentFactory;
	export default Footer;
}
declare module "virtual:lukurauha-shelf/components/Logo" {
	const Logo: import("astro/runtime/server/index.js").AstroComponentFactory;
	export default Logo;
}
declare module "virtual:lukurauha-shelf/components/Head" {
	const Head: import("astro/runtime/server/index.js").AstroComponentFactory;
	export default Head;
}
`;

export default function lukurauhaShelf(options: ShelfOptions = {}): AstroIntegration {
	const resolved = normalizeOptions(options);

	return {
		name: "@lukurauha/shelf",
		hooks: {
			"astro:config:setup": ({ config, injectRoute, logger, updateConfig }) => {
				if (Object.hasOwn(options, "customCss")) {
					logger.warn(
						"The `customCss` option was removed and is ignored. Remove it from lukurauhaShelf() in astro.config.mjs.",
					);
				}
				const existingFontVars = new Set((config.fonts ?? []).map((f) => f.cssVariable));
				const fontsToAdd = resolved.fonts
					? DEFAULT_FONT_DEFS.filter((f) => !existingFontVars.has(f.cssVariable))
					: [];

				const activeFontVars: ShelfFontVar[] = [];
				for (const def of DEFAULT_FONT_DEFS) {
					if (existingFontVars.has(def.cssVariable) || resolved.fonts) {
						activeFontVars.push(def.cssVariable);
					}
				}
				resolved.fontVars = activeFontVars;

				const base = resolved.basePath;
				injectRoute({
					pattern: base || "/",
					entrypoint: "@lukurauha/shelf/routes/index.astro",
					prerender: false,
				});
				injectRoute({
					pattern: `${base}/read/[slug]`,
					entrypoint: "@lukurauha/shelf/routes/read/[slug].astro",
					prerender: false,
				});
				injectRoute({
					pattern: `${base}/settings`,
					entrypoint: "@lukurauha/shelf/routes/settings.astro",
					prerender: false,
				});
				if (resolved.cmsPages) {
					injectRoute({
						pattern: "/[slug]",
						entrypoint: "@lukurauha/shelf/routes/[slug].astro",
						prerender: false,
					});
				}
				if (!resolved.disable404Route) {
					injectRoute({
						pattern: "/404",
						entrypoint: "@lukurauha/shelf/routes/404.astro",
						prerender: false,
					});
				}

				const usesCloudflare =
					config.adapter?.name === "@astrojs/cloudflare" ||
					config.integrations.some(({ name }) => name === "@astrojs/cloudflare");

				updateConfig({
					...(fontsToAdd.length > 0 ? { fonts: fontsToAdd } : {}),
					vite: {
						plugins: [vitePluginShelfVirtualModules(resolved, config.root)],
						...(usesCloudflare
							? {
									ssr: {
										noExternal: ["@lukurauha/shelf"],
									},
								}
							: {}),
					},
				});
			},
			"astro:config:done": ({ injectTypes }) => {
				injectTypes({
					filename: "virtual.d.ts",
					content: VIRTUAL_TYPES_DECLARATION,
				});
			},
		},
	};
}
