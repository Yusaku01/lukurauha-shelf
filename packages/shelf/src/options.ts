import { DEFAULT_LOCALE, type ShelfLocale } from "./lib/i18n/locale.js";
import { normalizeBasePath } from "./lib/ui/paths.js";

export type { ShelfLocale };

export interface ShelfComponentOverrides {
	/** Replace the site header (`SiteHeader.astro`). Receives `{ showAddAction?: boolean }`. */
	Header?: string;
	/** Replace the site footer (`SiteFooter.astro`). */
	Footer?: string;
	/** Replace the brand wordmark/logo (`Logo.astro`). */
	Logo?: string;
	/** Append tags inside `<head>` (`Head.astro`). */
	Head?: string;
}

export interface ShelfLinksOptions {
	/** Path to the "about" page, or `false` to omit the link. Defaults to `"/about"` when `cmsPages` is enabled. */
	about?: string | false;
	/** Path to the "privacy" page, or `false` to omit the link. Defaults to `"/privacy"` when `cmsPages` is enabled. */
	privacy?: string | false;
}

export interface ShelfFieldsOptions {
	/** Field that holds a book's title. Default: `"title"`. */
	title?: string;
	/** Portable Text field that holds a book's body. Default: `"content"`. */
	content?: string;
	/** Optional repeater field with id, term, and body sub-fields. Defaults to "notes" for books. */
	notes?: string;
	/** Optional `string` field shown as the author on covers. Covers show no author by default. */
	author?: string;
	/** Optional `image` field shown instead of the cloth cover. Covers show no image by default. */
	cover?: string;
}

interface ResolvedShelfFields {
	title: string;
	content: string;
	notes?: string;
	author?: string;
	cover?: string;
}

export interface ShelfOptions {
	/**
	 * EmDash collection whose entries are the books on the shelf. Default: `"books"`
	 * (created by the lukurauha seed). Point it at an existing collection such as
	 * `"posts"` to read that instead. Set the collection's URL pattern to
	 * `<basePath>/read/{slug}` so EmDash's preview links open in the reader.
	 */
	collection?: string;
	/** Which fields of `collection` hold the title and the body. */
	fields?: ShelfFieldsOptions;
	/** Site title shown in browser tabs and EmDash pages. Default: `"lukurauha shelf"`. */
	title?: string;
	/** Default meta description. */
	description?: string;
	/** Mount path for shelf routes (`"/"` by default, or e.g. `"/shelf"`). */
	basePath?: string;
	/** Component override entrypoints (relative to project root or package specifiers). */
	components?: ShelfComponentOverrides;
	/** Register Google Fonts (Literata, Noto Sans JP, Noto Serif JP) via Astro's font API. Default: `true`. */
	fonts?: boolean;
	/** Inject EmDash-managed `pages` route at `/[slug]`. Defaults to `true` when `basePath` is `"/"`. */
	cmsPages?: boolean;
	/** Skip injecting `/404`. Defaults to `false` at `"/"` and `true` when mounted under a sub-path. */
	disable404Route?: boolean;
	/** Footer and settings links for about and privacy pages. */
	links?: ShelfLinksOptions;
	/** Default UI language when no browser preference cookie is set. Default: `"en"`. */
	defaultLocale?: ShelfLocale;
}

export type ShelfFontVar = "--font-latin" | "--font-gothic" | "--font-mincho";

export interface ResolvedShelfConfig {
	title: string;
	description: string;
	hasCustomDescription: boolean;
	collection: string;
	fields: ResolvedShelfFields;
	defaultLocale: ShelfLocale;
	basePath: string;
	components: Required<ShelfComponentOverrides>;
	fonts: boolean;
	fontVars: ShelfFontVar[];
	cmsPages: boolean;
	disable404Route: boolean;
	links: {
		about: string | false;
		privacy: string | false;
	};
}

const DEFAULT_COLLECTION = "books";
const DEFAULT_TITLE = "lukurauha shelf";
const DEFAULT_DESCRIPTION = "Turn long texts into page one. A quiet, self-hosted reading shelf.";

export function normalizeOptions(options: ShelfOptions = {}): ResolvedShelfConfig {
	const basePath = normalizeBasePath(options.basePath);
	const isRoot = basePath === "";
	const cmsPages = options.cmsPages ?? isRoot;
	const disable404Route = options.disable404Route ?? !isRoot;
	const author = options.fields?.author?.trim();
	const cover = options.fields?.cover?.trim();
	const collection = options.collection?.trim() || DEFAULT_COLLECTION;
	const notes =
		options.fields?.notes?.trim() || (collection === DEFAULT_COLLECTION ? "notes" : undefined);
	return {
		title: options.title ?? DEFAULT_TITLE,
		description: options.description ?? DEFAULT_DESCRIPTION,
		hasCustomDescription: options.description !== undefined,
		collection,
		fields: {
			title: options.fields?.title?.trim() || "title",
			content: options.fields?.content?.trim() || "content",
			...(notes ? { notes } : {}),
			...(author ? { author } : {}),
			...(cover ? { cover } : {}),
		},
		defaultLocale: options.defaultLocale ?? DEFAULT_LOCALE,
		basePath,
		components: {
			Header: options.components?.Header ?? "",
			Footer: options.components?.Footer ?? "",
			Logo: options.components?.Logo ?? "",
			Head: options.components?.Head ?? "",
		},
		fonts: options.fonts ?? true,
		fontVars: ["--font-latin", "--font-gothic", "--font-mincho"],
		cmsPages,
		disable404Route,
		links: {
			about: options.links?.about ?? (cmsPages ? "/about" : false),
			privacy: options.links?.privacy ?? (cmsPages ? "/privacy" : false),
		},
	};
}
