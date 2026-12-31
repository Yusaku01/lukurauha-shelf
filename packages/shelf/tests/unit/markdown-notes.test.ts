import { portableTextToMarkdown } from "emdash/client";
import { describe, expect, it } from "vitest";

import { markdownWithNotes } from "../../src/lib/book/markdown-notes.js";

const source = [
	"IoT[^iot] and [message queue][^mq]. See [the manual][manual].",
	"",
	"[^iot]: Internet of Things.",
	"    Devices exchange data over a network.",
	"[^mq]: A queue for messages.",
	"[manual]: https://example.com/manual",
].join("\n");

describe("Markdown term explanations", () => {
	it("links the written term while keeping ordinary reference links and continuation text", () => {
		const { content, notes } = markdownWithNotes(source, true);
		expect(portableTextToMarkdown(content)).toContain(
			"[IoT](#note-iot) and [message queue](#note-mq). See [the manual](https://example.com/manual).",
		);
		expect(notes).toEqual([
			{ id: "iot", term: "IoT", body: "Internet of Things. Devices exchange data over a network." },
			{ id: "mq", term: "message queue", body: "A queue for messages." },
		]);
	});

	it.each([
		["今日は木漏れ日", "今日は", "木漏れ日"],
		["学ぶのは人工知能", "学ぶのは", "人工知能"],
		["[森の中の光]", "", "森の中の光"],
		["東京大学", "", "東京大学"],
	])("preserves the text around %s", (input, prefix, term) => {
		const { content, notes } = markdownWithNotes(`${input}[^a]。\n\n[^a]: 解説`, true);
		expect(notes).toEqual([{ id: "a", term, body: "解説" }]);
		expect(portableTextToMarkdown(content)).toContain(`${prefix}[${term}](#note-a)。`);
	});

	it("keeps the text and definition when the collection cannot store notes", () => {
		const { content, notes } = markdownWithNotes(
			"IoT[^iot].\n\n[^iot]: Internet of Things.",
			false,
		);
		const text = portableTextToMarkdown(content).replaceAll("\\", "");
		expect(text).toContain("IoT[^iot].");
		expect(text).toContain("[^iot]: Internet of Things.");
		expect(notes).toEqual([]);
	});

	it("leaves Markdown examples and unknown references readable", () => {
		const markdown = "A term[^missing].\n\n```md\nIoT[^iot]\n[^iot]: Internet of Things.\n```";
		const { content, notes } = markdownWithNotes(markdown, true);
		expect(portableTextToMarkdown(content).replaceAll("\\", "")).toContain(markdown);
		expect(notes).toEqual([]);
	});
});
