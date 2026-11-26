import { describe, expect, test } from "vitest";

import { highlightCode } from "./-highlighter";
import { CODE_IMAGE_LANGUAGES, type CodeImageLanguage } from "./-model";

const samples: Record<Exclude<CodeImageLanguage, "plain">, string> = {
	typescript: "const answer: number = 42",
	tsx: "const view = <main>{answer}</main>",
	javascript: "const answer = 42",
	jsx: "const view = <main>{answer}</main>",
	python: "answer = 42",
	json: '{"answer":42}',
	html: '<main data-answer="42"></main>',
	css: "main { color: #5ad4e6; }",
	bash: "echo 'karma'",
	markdown: "# Karma\n\nLocal-first code images.",
	elixir: "defmodule Karma do\nend",
	sql: "select * from snippets where theme = 'karma';",
};

function joinTokens(lines: Array<Array<{ content: string }>>) {
	return lines.map((line) => line.map((token) => token.content).join("")).join("\n");
}

describe("code-image Shiki highlighter", () => {
	test("loads each curated grammar and preserves the source text", async () => {
		for (const language of CODE_IMAGE_LANGUAGES) {
			if (language.id === "plain") continue;
			const code = samples[language.id];
			const tokens = await highlightCode(code, language.id);
			expect(joinTokens(tokens), language.id).toBe(code);
		}
	}, 20_000);

	test("supports plain text with Karma Dark", async () => {
		const code = "<script>alert('local')</script>";
		const plain = await highlightCode(code, "plain");
		expect(joinTokens(plain)).toBe(code);

		const typescript = await highlightCode(samples.typescript, "typescript");
		expect(joinTokens(typescript)).toBe(samples.typescript);
	});
});
