import type { APIRoute } from "astro";

import { loadDocPages, siteBaseUrl } from "../lib/llms";

export const prerender = true;

export const GET: APIRoute = ({ site }) => {
	const base = siteBaseUrl(site);
	const pages = loadDocPages("en");

	const lines = [
		"# lukurauha shelf",
		"",
		"> Turn long Markdown, text, and HTML into a quiet, paged reading shelf. Built with Astro and EmDash.",
		"",
		`- Full documentation (combined Markdown): ${base}/llms-full.txt`,
		`- Japanese index: ${base}/ja/llms.txt (docs: ${base}/ja/docs/)`,
		"",
		"## Documentation",
		"",
		...pages.map(
			(p) => `- [${p.title}](${base}${p.urlPath})${p.description ? `: ${p.description}` : ""}`,
		),
		"",
	];

	return new Response(lines.join("\n"), {
		headers: { "Content-Type": "text/plain; charset=utf-8" },
	});
};
