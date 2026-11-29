import type { APIRoute } from "astro";

import { loadDocPages, siteBaseUrl } from "../../lib/llms";

export const prerender = true;

export const GET: APIRoute = ({ site }) => {
	const base = siteBaseUrl(site);
	const pages = loadDocPages("ja");

	const sections = pages.map((p) => {
		const header = [`# ${p.title}`, `URL: ${base}${p.urlPath}`];
		if (p.description) header.push(`Description: ${p.description}`);
		return `${header.join("\n")}\n\n${p.body}`;
	});

	return new Response(`${sections.join("\n\n---\n\n")}\n`, {
		headers: { "Content-Type": "text/plain; charset=utf-8" },
	});
};
