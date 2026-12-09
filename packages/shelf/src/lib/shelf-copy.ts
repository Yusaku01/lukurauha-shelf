import type { SettingField } from "emdash";

import { LOCALE_NAMES, SHELF_LOCALES, type ShelfLocale } from "./i18n/locale.js";

const TEXT_SLOTS = {
	shelfHeading: {
		label: "Shelf heading",
		description: "Shown above the books. Leave empty to use the built-in heading.",
		multiline: false,
	},
	guestLede: {
		label: "Shelf introduction",
		description:
			"Shown under the shelf heading to visitors who are not signed in. Leave empty to use the built-in text.",
		multiline: true,
	},
	bookCount: {
		label: "Book count",
		description:
			"Shown next to the shelf heading. {count} is replaced with the number of books, for example “{count} posts”. Leave empty to use the built-in wording.",
		multiline: false,
	},
} as const;

type ShelfTextSlot = keyof typeof TEXT_SLOTS;

const SHOW_SHELF_HEADER = "showShelfHeader";
const SHOW_BOOK_COUNT = "showBookCount";

const suffix = (locale: ShelfLocale) => locale.charAt(0).toUpperCase() + locale.slice(1);

function shelfTextSettingKey(slot: ShelfTextSlot, locale: ShelfLocale) {
	return `${slot}${suffix(locale)}`;
}

export function shelfCopySettingsSchema(): Record<string, SettingField> {
	const schema: Record<string, SettingField> = {
		[SHOW_SHELF_HEADER]: {
			type: "boolean",
			label: "Show the shelf heading",
			description: "Turn off to hide the heading, book count, and introduction above the books.",
			default: true,
		},
		[SHOW_BOOK_COUNT]: {
			type: "boolean",
			label: "Show the book count",
			description: "Turn off to hide the number next to the shelf headings.",
			default: true,
		},
	};
	for (const slot of Object.keys(TEXT_SLOTS) as ShelfTextSlot[]) {
		const field = TEXT_SLOTS[slot];
		for (const locale of SHELF_LOCALES) {
			schema[shelfTextSettingKey(slot, locale)] = {
				type: "string",
				label: `${field.label} (${LOCALE_NAMES[locale]})`,
				description: field.description,
				multiline: field.multiline,
			};
		}
	}
	return schema;
}

export interface ShelfCopyDefaults {
	shelfHeading: string;
	guestLede: string;
	bookCount: (count: number) => string;
}

export interface ShelfCopy extends ShelfCopyDefaults {
	showHeader: boolean;
	showCount: boolean;
}

function customText(value: unknown) {
	return typeof value === "string" && value.trim() ? value.trim() : null;
}

export function resolveShelfCopy(
	settings: Partial<Record<string, unknown>>,
	locale: ShelfLocale,
	defaults: ShelfCopyDefaults,
): ShelfCopy {
	const text = (slot: ShelfTextSlot) => customText(settings[shelfTextSettingKey(slot, locale)]);
	const countTemplate = text("bookCount");
	return {
		showHeader: settings[SHOW_SHELF_HEADER] !== false,
		showCount: settings[SHOW_BOOK_COUNT] !== false,
		shelfHeading: text("shelfHeading") ?? defaults.shelfHeading,
		guestLede: text("guestLede") ?? defaults.guestLede,
		bookCount: countTemplate
			? (count) => countTemplate.replaceAll("{count}", String(count))
			: defaults.bookCount,
	};
}
