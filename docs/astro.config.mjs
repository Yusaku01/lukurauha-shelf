// @ts-check
import starlight from "@astrojs/starlight";
import { defineConfig, fontProviders } from "astro/config";

import { REPO } from "./src/consts.ts";

export default defineConfig({
	site: "https://shelf.lukurauha.me",
	fonts: [
		{
			provider: fontProviders.google(),
			name: "Noto Sans JP",
			cssVariable: "--font-gothic",
			weights: ["400 700"],
			subsets: ["latin", "japanese"],
			// Same as @lukurauha/shelf: Astro takes family-wide metrics from the Japanese
			// subset, so its generated Latin fallback renders about twice as wide. Use plain
			// system fonts instead.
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
			name: "Literata",
			cssVariable: "--font-latin",
			weights: ["500 700"],
			subsets: ["latin", "latin-ext"],
			fallbacks: [],
		},
		{
			provider: fontProviders.google(),
			name: "Noto Serif JP",
			cssVariable: "--font-mincho",
			weights: ["500 700"],
			subsets: ["japanese"],
			fallbacks: ["Hiragino Mincho ProN", "Yu Mincho", "YuMincho", "serif"],
			optimizedFallbacks: false,
		},
	],
	integrations: [
		starlight({
			title: "lukurauha shelf",
			description:
				"Turn long Markdown, text, and HTML into a quiet, paged reading shelf. Built with Astro and EmDash.",
			disable404Route: true,
			routeMiddleware: "./src/route-middleware.ts",
			defaultLocale: "root",
			locales: {
				root: { label: "English", lang: "en" },
				ja: { label: "日本語", lang: "ja" },
			},
			logo: { light: "./src/logo-light.svg", dark: "./src/logo-dark.svg", replacesTitle: true },
			favicon: "/favicon.svg",
			social: [{ icon: "github", label: "GitHub", href: REPO }],
			editLink: { baseUrl: `${REPO}/edit/main/docs/` },
			customCss: ["./src/styles/brand.css"],
			components: {
				Head: "./src/components/Head.astro",
				Header: "./src/components/Header.astro",
				Hero: "./src/components/Hero.astro",
				Footer: "./src/components/Footer.astro",
			},
			sidebar: [
				{
					label: "Using",
					translations: { ja: "使う" },
					items: [
						{
							label: "Introduction",
							translations: { ja: "はじめに" },
							slug: "docs",
						},
						{
							label: "Data and storage",
							translations: { ja: "本とデータの置き場所" },
							slug: "docs/data",
						},
					],
				},
				{
					label: "Setup and hosting",
					translations: { ja: "導入と運用" },
					items: [
						{
							label: "Getting started",
							translations: { ja: "手元で動かす" },
							slug: "docs/getting-started",
						},
						{
							label: "Self-hosting",
							translations: { ja: "公開と運用" },
							slug: "docs/self-hosting",
						},
						{
							label: "Customizing",
							translations: { ja: "設定と部品" },
							slug: "docs/customizing",
						},
						{
							label: "AI coding agents",
							translations: { ja: "AI での開発" },
							slug: "docs/ai-agents",
						},
					],
				},
			],
		}),
	],
});
