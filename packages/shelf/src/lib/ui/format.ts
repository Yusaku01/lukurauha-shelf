function percent(ratio: number | undefined | null) {
	if (ratio == null) return null;
	return Math.round(ratio * 100);
}

export function progressLabel(ratio: number | undefined | null) {
	const p = percent(ratio);
	if (p == null || p === 0) return "未読";
	if (p >= 100) return "読了";
	return `${p}%`;
}

const rtf = new Intl.RelativeTimeFormat("ja", { numeric: "auto" });
export function relative(iso: string | null | undefined) {
	if (!iso) return "";
	const diff = (new Date(iso).getTime() - Date.now()) / 1000;
	const abs = Math.abs(diff);
	if (abs < 60) return "たった今";
	if (abs < 3600) return rtf.format(Math.round(diff / 60), "minute");
	if (abs < 86400) return rtf.format(Math.round(diff / 3600), "hour");
	if (abs < 86400 * 30) return rtf.format(Math.round(diff / 86400), "day");
	return new Date(iso).toLocaleDateString("ja-JP", {
		year: "numeric",
		month: "short",
		day: "numeric",
	});
}
