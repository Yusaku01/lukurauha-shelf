export const SHELF_LOCALES = ["en", "ja", "fr"] as const;

export type ShelfLocale = (typeof SHELF_LOCALES)[number];

export const LOCALE_NAMES: Record<ShelfLocale, string> = {
	en: "English",
	ja: "日本語",
	fr: "Français",
};

export const DEFAULT_LOCALE: ShelfLocale = "en";
export const LOCALE_COOKIE = "lukurauha-locale";
export const EMDASH_LOCALE_COOKIE = "emdash-locale";

const COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

export function parseShelfLocale(value: string | null | undefined): ShelfLocale | null {
	if (!value) return null;
	const normalized = value.trim().toLowerCase();
	return (
		SHELF_LOCALES.find((locale) => normalized === locale || normalized.startsWith(`${locale}-`)) ??
		null
	);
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
