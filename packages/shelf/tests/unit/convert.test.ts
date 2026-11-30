import { describe, expect, it } from "vitest";

import {
	byteLength,
	deriveTitle,
	detectFormat,
	guessPastedFormat,
	toHtml,
} from "../../src/lib/book/convert.js";

describe("detectFormat", () => {
	it("recognises supported extensions case-insensitively", () => {
		expect(detectFormat("Notes.MD")).toBe("markdown");
		expect(detectFormat("page.htm")).toBe("html");
		expect(detectFormat("log.txt")).toBe("text");
	});

	it("rejects unsupported files", () => {
		expect(detectFormat("book.epub")).toBeNull();
		expect(detectFormat("scan.pdf", "application/pdf")).toBeNull();
	});
});

describe("guessPastedFormat", () => {
	it("treats headings and lists as Markdown", () => {
		expect(guessPastedFormat("# 見出し\n\n本文")).toBe("markdown");
		expect(guessPastedFormat("- 一つ目\n- 二つ目")).toBe("markdown");
	});

	it("treats a full HTML document as HTML", () => {
		expect(guessPastedFormat("<!doctype html><html><body>x</body></html>")).toBe("html");
	});

	it("falls back to plain text", () => {
		expect(guessPastedFormat("ただの文章です。\n二行目。")).toBe("text");
	});
});

describe("deriveTitle", () => {
	it("uses the first heading or fallback cleanly", () => {
		expect(deriveTitle("# 雪の手紙\n\n本文", "markdown")).toBe("雪の手紙");
		expect(deriveTitle("<html><head><title>題名 &amp; 副題</title></head></html>", "html")).toBe(
			"題名 & 副題",
		);
		expect(deriveTitle("   ", "text", "メモ")).toBe("メモ");
		expect(deriveTitle("   ", "text")).toBe("Untitled");
	});
});

describe("toHtml", () => {
	it("converts Markdown with external link safety and lazy images", () => {
		const html = toHtml(
			"# タイトル\n\n[参考](https://example.com) ![図](https://example.com/a.png)",
			"markdown",
		);
		expect(html).toContain("<h1>タイトル</h1>");
		expect(html).toContain('target="_blank"');
		expect(html).toContain('rel="noopener noreferrer"');
		expect(html).toContain('loading="lazy"');
	});

	it("strips scripts, chrome tags, and dangerous URLs from HTML", () => {
		const dirty =
			'<html><body><nav><a href="/">Menu</a></nav><main><h1 onclick="alert(1)">安全</h1><script>evil()</script><a href="javascript:alert(2)">Bad</a><p>本文</p></main></body></html>';
		const clean = toHtml(dirty, "html");
		expect(clean).not.toContain("Menu");
		expect(clean).not.toContain("evil");
		expect(clean).not.toContain("onclick");
		expect(clean).not.toContain("javascript:");
		expect(clean).toContain("<h1>安全</h1>");
		expect(clean).toContain("<p>本文</p>");
	});

	it("escapes plain text and preserves line breaks", () => {
		const html = toHtml("1 < 2\n改行\n\n次の段落", "text");
		expect(html).toContain("1 &lt; 2<br />改行");
		expect(html).toContain("<p>次の段落</p>");
	});

	it("measures UTF-8 byte length", () => {
		expect(byteLength("あ")).toBe(3);
	});
});
