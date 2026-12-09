import type { APIRoute } from "astro";

import { loadDocPages, siteBaseUrl } from "../../lib/llms";

export const prerender = true;

export const GET: APIRoute = ({ site }) => {
	const base = siteBaseUrl(site);
	const pages = loadDocPages("ja");

	const lines = [
		"# lukurauha shelf",
		"",
		"> 手元の長い文章を、ページをめくって読む一冊の本にする読書アプリ（Astro Integration + EmDash Plugin）。",
		"",
		`- 全文ドキュメント（Markdown 結合版）: ${base}/ja/llms-full.txt`,
		`- English index: ${base}/llms.txt (docs: ${base}/docs/)`,
		"",
		"## ドキュメント一覧",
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
