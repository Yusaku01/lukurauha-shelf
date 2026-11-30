export interface DocPage {
	slug: string;
	urlPath: string;
	title: string;
	description: string;
	body: string;
}

const DOC_SLUGS = [
	"index",
	"getting-started",
	"self-hosting",
	"reading",
	"data",
	"customizing",
] as const;

const RAW_EN_DOCS = import.meta.glob<string>("../content/docs/docs/*.md", {
	query: "?raw",
	import: "default",
	eager: true,
});

const RAW_JA_DOCS = import.meta.glob<string>("../content/docs/ja/docs/*.md", {
	query: "?raw",
	import: "default",
	eager: true,
});

const FRONTMATTER_BLOCK = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/;
const TITLE_LINE = /^title:\s*(.+)$/m;
const DESCRIPTION_LINE = /^description:\s*(.+)$/m;
const OUTER_QUOTES = /^["']|["']$/g;
const TRAILING_SLASH = /\/$/;
const RELATIVE_IMAGE_LINE = /^!\[[^\]]*\]\(\.\.\/[^)]+\)\r?\n?/gm;
const EXCESS_BLANK_LINES = /\n{3,}/g;

function stripRelativeImages(markdown: string): string {
	return markdown.replace(RELATIVE_IMAGE_LINE, "").replace(EXCESS_BLANK_LINES, "\n\n").trim();
}

function stripQuotes(value: string): string {
	return value.trim().replace(OUTER_QUOTES, "");
}

export function siteBaseUrl(site: URL | undefined): string {
	return (site?.toString() ?? "https://shelf.lukurauha.me").replace(TRAILING_SLASH, "");
}

export function loadDocPages(locale: "en" | "ja" = "en"): DocPage[] {
	const pages: DocPage[] = [];
	const prefix = locale === "ja" ? "/ja" : "";
	const rawMap = locale === "ja" ? RAW_JA_DOCS : RAW_EN_DOCS;
	const dirPrefix = locale === "ja" ? "../content/docs/ja/docs" : "../content/docs/docs";

	for (const slug of DOC_SLUGS) {
		const raw = rawMap[`${dirPrefix}/${slug}.md`];
		if (!raw) {
			throw new Error(`Missing ${locale} doc markdown for slug "${slug}"`);
		}
		const fm = FRONTMATTER_BLOCK.exec(raw);
		const frontmatter = fm?.[1] ?? "";
		const title = stripQuotes(TITLE_LINE.exec(frontmatter)?.[1] ?? slug);
		const description = stripQuotes(DESCRIPTION_LINE.exec(frontmatter)?.[1] ?? "");
		const body = stripRelativeImages(fm ? raw.slice(fm[0].length) : raw);
		const urlPath = slug === "index" ? `${prefix}/docs/` : `${prefix}/docs/${slug}/`;
		pages.push({ slug, urlPath, title, description, body });
	}

	return pages;
}
