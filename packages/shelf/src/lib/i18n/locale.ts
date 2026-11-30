export type ShelfLocale = "en" | "ja";

export const DEFAULT_LOCALE: ShelfLocale = "en";
export const LOCALE_COOKIE = "lukurauha-locale";
export const EMDASH_LOCALE_COOKIE = "emdash-locale";

const COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

export function parseShelfLocale(value: string | null | undefined): ShelfLocale | null {
	if (!value) return null;
	const normalized = value.trim().toLowerCase();
	if (normalized === "en" || normalized.startsWith("en-")) return "en";
	if (normalized === "ja" || normalized.startsWith("ja-")) return "ja";
	return null;
}

export function resolveShelfLocale(
	cookies: { get(name: string): { value: string } | undefined },
	fallback: ShelfLocale = DEFAULT_LOCALE,
): ShelfLocale {
	return parseShelfLocale(cookies.get(LOCALE_COOKIE)?.value) ?? fallback;
}

export function getClientLocale(): ShelfLocale {
	if (typeof document === "undefined") return DEFAULT_LOCALE;
	return (
		parseShelfLocale(document.documentElement.dataset.shelfLocale) ??
		parseShelfLocale(document.documentElement.lang) ??
		DEFAULT_LOCALE
	);
}

export function syncEmdashLocaleCookie(locale: ShelfLocale): void {
	if (typeof document === "undefined") return;
	const secure = location.protocol === "https:" ? "; Secure" : "";
	document.cookie = `${EMDASH_LOCALE_COOKIE}=${locale}; Path=/_emdash; SameSite=Lax; Max-Age=${COOKIE_MAX_AGE}${secure}`;
}

export function setClientLocale(locale: ShelfLocale): void {
	if (typeof document === "undefined") return;
	const secure = location.protocol === "https:" ? "; Secure" : "";
	document.cookie = `${LOCALE_COOKIE}=${locale}; Path=/; SameSite=Lax; Max-Age=${COOKIE_MAX_AGE}${secure}`;
	syncEmdashLocaleCookie(locale);
}
