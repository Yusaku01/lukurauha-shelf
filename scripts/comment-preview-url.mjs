const MARKER = "<!-- lukurauha-shelf-preview -->";
const TRAILING_SLASH = /\/$/;
const BOT_LOGIN = "github-actions[bot]";
const PER_PAGE = 100;

async function githubRequest(url, token, options = {}) {
	const response = await fetch(url, {
		...options,
		headers: {
			Accept: "application/vnd.github+json",
			Authorization: `Bearer ${token}`,
			"X-GitHub-Api-Version": "2022-11-28",
			...options.headers,
		},
	});
	if (!response.ok) {
		const text = await response.text();
		throw new Error(`GitHub API ${response.status} on ${url}: ${text}`);
	}
	return response.json();
}

async function findExistingPreviewComment(baseApi, prNumber, token) {
	for (let page = 1; ; page += 1) {
		const comments = await githubRequest(
			`${baseApi}/issues/${prNumber}/comments?per_page=${PER_PAGE}&page=${page}`,
			token,
		);
		const match = comments.find(
			(comment) =>
				comment.user?.login === BOT_LOGIN &&
				typeof comment.body === "string" &&
				comment.body.includes(MARKER),
		);
		if (match) {
			return match;
		}
		if (comments.length < PER_PAGE) {
			return null;
		}
	}
}

function buildCommentBody(previewUrl, commitSha) {
	const baseUrl = previewUrl.replace(TRAILING_SLASH, "");
	const lines = [
		MARKER,
		"### Shelf Preview",
		"",
		`- **Preview URL**: ${baseUrl}/`,
		`- **Quick links**: [Bookshelf](${baseUrl}/) · [Settings](${baseUrl}/settings/)`,
	];
	if (commitSha) {
		lines.push(`- **Commit**: \`${commitSha.slice(0, 7)}\``);
	}
	lines.push(
		"",
		"_Backed by the shared preview D1/R2 database (guest reading works immediately; passkeys bind per origin)._",
	);
	return lines.join("\n");
}

async function main() {
	const token = process.env.GITHUB_TOKEN;
	const repo = process.env.GITHUB_REPOSITORY;
	const prNumber = process.env.PR_NUMBER;
	const commitSha = process.env.COMMIT_SHA?.trim() ?? "";
	const previewUrl = process.env.PREVIEW_URL;

	if (!token || !repo || !prNumber || !previewUrl) {
		throw new Error("GITHUB_TOKEN, GITHUB_REPOSITORY, PR_NUMBER, and PREVIEW_URL are required.");
	}

	const baseApi = `https://api.github.com/repos/${repo}`;
	const existing = await findExistingPreviewComment(baseApi, prNumber, token);
	const body = buildCommentBody(previewUrl, commitSha);

	if (existing) {
		await githubRequest(`${baseApi}/issues/comments/${existing.id}`, token, {
			method: "PATCH",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({ body }),
		});
	} else {
		await githubRequest(`${baseApi}/issues/${prNumber}/comments`, token, {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({ body }),
		});
	}
}

await main();
