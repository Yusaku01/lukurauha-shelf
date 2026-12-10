import { getPluginSettings } from "emdash";

import type { ShelfLocale } from "../i18n/locale.js";
import { PLUGIN_ID } from "../plugin-id.js";
import { resolveShelfCopy, type ShelfCopyDefaults } from "../shelf-copy.js";

export async function readShelfCopy(locale: ShelfLocale, defaults: ShelfCopyDefaults) {
	let settings: Record<string, unknown> = {};
	try {
		settings = await getPluginSettings(PLUGIN_ID);
	} catch (error) {
		console.error("[lukurauha-shelf] could not read shelf settings:", error);
	}
	return resolveShelfCopy(settings, locale, defaults);
}
