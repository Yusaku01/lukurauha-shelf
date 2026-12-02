function contentUrl(collection: string, id: string, action: string) {
	return `/_emdash/api/content/${encodeURIComponent(collection)}/${encodeURIComponent(id)}/${action}`;
}

function postContent(collection: string, id: string, action: string, body?: unknown) {
	return fetch(contentUrl(collection, id, action), {
		method: "POST",
		credentials: "same-origin",
		headers: { "Content-Type": "application/json", "X-EmDash-Request": "1" },
		body: body === undefined ? undefined : JSON.stringify(body),
	});
}

export async function openDraft(collection: string, id: string): Promise<string | null> {
	try {
		const res = await postContent(collection, id, "preview-url", { expiresIn: "1h" });
		if (!res.ok) return null;
		const json = (await res.json().catch(() => null)) as { data?: { url?: string } } | null;
		return json?.data?.url ?? null;
	} catch {
		return null;
	}
}

export async function publishDraft(collection: string, id: string): Promise<boolean> {
	try {
		return (await postContent(collection, id, "publish")).ok;
	} catch {
		return false;
	}
}
