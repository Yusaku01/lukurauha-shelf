import { DEFAULT_LOCALE, type ShelfLocale } from "../i18n/locale.js";
import { getMessages } from "../i18n/messages.js";

function percent(ratio: number | undefined | null) {
	if (ratio == null) return null;
	return Math.round(ratio * 100);
}

export function progressLabel(
	ratio: number | undefined | null,
	locale: ShelfLocale = DEFAULT_LOCALE,
) {
	const p = percent(ratio);
	const m = getMessages(locale).format;
	if (p == null || p === 0) return m.unread;
	if (p >= 100) return m.finished;
	return m.percent(p);
}

export function bookTitle(title: string, locale: ShelfLocale = DEFAULT_LOCALE) {
	return title.trim() || getMessages(locale).format.untitled;
}

const rtfByLocale: Record<ShelfLocale, Intl.RelativeTimeFormat> = {
	en: new Intl.RelativeTimeFormat("en", { numeric: "auto" }),
	ja: new Intl.RelativeTimeFormat("ja", { numeric: "auto" }),
	fr: new Intl.RelativeTimeFormat("fr", { numeric: "auto" }),
};

const dateLocaleTag: Record<ShelfLocale, string> = {
	en: "en-US",
	ja: "ja-JP",
	fr: "fr-FR",
};

export function relative(iso: string | null | undefined, locale: ShelfLocale = DEFAULT_LOCALE) {
	if (!iso) return "";
	const diff = (new Date(iso).getTime() - Date.now()) / 1000;
	const abs = Math.abs(diff);
	if (abs < 60) return getMessages(locale).format.justNow;
	const rtf = rtfByLocale[locale];
	if (abs < 3600) return rtf.format(Math.round(diff / 60), "minute");
	if (abs < 86400) return rtf.format(Math.round(diff / 3600), "hour");
	if (abs < 86400 * 30) return rtf.format(Math.round(diff / 86400), "day");
	return new Date(iso).toLocaleDateString(dateLocaleTag[locale], {
		year: "numeric",
		month: "short",
		day: "numeric",
	});
}
