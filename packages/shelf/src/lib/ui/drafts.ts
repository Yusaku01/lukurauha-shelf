export async function openDraft(collection: string, id: string): Promise<string | null> {
	try {
		const res = await fetch(
			`/_emdash/api/content/${encodeURIComponent(collection)}/${encodeURIComponent(id)}/preview-url`,
			{
				method: "POST",
				credentials: "same-origin",
				headers: { "Content-Type": "application/json", "X-EmDash-Request": "1" },
				body: JSON.stringify({ expiresIn: "1h" }),
			},
		);
		if (!res.ok) return null;
		const json = (await res.json().catch(() => null)) as { data?: { url?: string } } | null;
		return json?.data?.url ?? null;
	} catch {
		return null;
	}
}
