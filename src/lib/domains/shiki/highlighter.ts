/**
 * Slim Shiki highlighter shared by MDX, slides, and RWC. Languages are
 * precompiled explicitly so build/runtime bundles only include the syntaxes the
 * site actually renders.
 */
import type { BundledLanguage } from "shiki";

import { defaultTheme } from "@sreetamdas/karma";
import { createHighlighterCore, normalizeTheme } from "shiki/core";
import { createJavaScriptRegexEngine } from "shiki/engine/javascript";

import { toKarmaThemeRegistration } from "./theme";

export type BundledLangs = (typeof _preloaded_langs)[number];
const _preloaded_langs = [
	"typescript",
	"tsx",
	"json",
	"markdown",
	"html",
	"css",
	"shell",
	"elixir",
] satisfies Array<BundledLanguage>;

const theme = normalizeTheme(toKarmaThemeRegistration(defaultTheme));
const karmaHighlighter = createHighlighterCore({
	langs: [
		import("@shikijs/langs-precompiled/css"),
		import("@shikijs/langs-precompiled/elixir"),
		import("@shikijs/langs-precompiled/html"),
		import("@shikijs/langs-precompiled/json"),
		import("@shikijs/langs-precompiled/markdown"),
		import("@shikijs/langs-precompiled/shell"),
		import("@shikijs/langs-precompiled/tsx"),
		import("@shikijs/langs-precompiled/typescript"),
	],
	themes: [theme],
	engine: createJavaScriptRegexEngine(),
});

export type KarmaHighlighter = Awaited<typeof karmaHighlighter>;
export async function getSlimKarmaHighlighter(): Promise<KarmaHighlighter> {
	const highlighter = await karmaHighlighter;

	return highlighter;
}
