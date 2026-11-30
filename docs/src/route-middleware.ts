import { defineRouteMiddleware } from "@astrojs/starlight/route-data";

const OG_IMAGE_ALT = {
	en: "lukurauha shelf — Turn long texts into a quiet book",
	ja: "lukurauha shelf — 長い文章を、静かな一冊の本に",
} as const;

const NOT_FOUND_PATH = /^\/404(?:\.html|\/)?$/;

export const onRequest = defineRouteMiddleware((context) => {
	const route = context.locals.starlightRoute;
	const locale = route.lang === "ja" ? "ja" : "en";

	// The 404 page has no real address or translation, so drop the canonical,
	// hreflang, and og:url Starlight derives from the path, and keep it out of indexes.
	if (NOT_FOUND_PATH.test(context.url.pathname)) {
		route.head = route.head.filter(
			({ tag, attrs }) =>
				!(tag === "link" && (attrs?.rel === "canonical" || attrs?.rel === "alternate")) &&
				!(tag === "meta" && attrs?.property === "og:url"),
		);
		route.head.push({ tag: "meta", attrs: { name: "robots", content: "noindex" } });
	}

	const image = new URL(`/og/${locale}.png`, context.site ?? context.url).href;
	route.head.push(
		{ tag: "meta", attrs: { property: "og:image", content: image } },
		{ tag: "meta", attrs: { property: "og:image:width", content: "1200" } },
		{ tag: "meta", attrs: { property: "og:image:height", content: "630" } },
		{ tag: "meta", attrs: { property: "og:image:alt", content: OG_IMAGE_ALT[locale] } },
	);
});
