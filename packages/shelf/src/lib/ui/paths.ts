const TRAILING_SLASHES = /\/+$/;
const LEADING_SLASHES = /^\/+/;

export function normalizeBasePath(base?: string): string {
	if (!base) return "";
	const trimmed = base.trim().replace(TRAILING_SLASHES, "");
	if (!trimmed || trimmed === "/") return "";
	return trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
}

export function shelfPath(path: string, base?: string): string {
	const resolvedBase =
		base !== undefined
			? normalizeBasePath(base)
			: typeof document !== "undefined"
				? normalizeBasePath(document.documentElement.dataset.shelfBase)
				: "";
	const clean = path.replace(LEADING_SLASHES, "");
	if (!clean) return resolvedBase ? `${resolvedBase}/` : "/";
	return resolvedBase ? `${resolvedBase}/${clean}` : `/${clean}`;
}

export function loginUrl(back: string): string {
	return `/_emdash/admin/login?redirect=${encodeURIComponent(back)}`;
}
