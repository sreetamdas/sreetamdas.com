/**
 * Browser-only Shiki instance for the code-image editor. It loads Karma Dark
 * once and fetches only the grammar selected by the visitor.
 */
import type { HighlighterCore, LanguageRegistration, ThemedToken } from "shiki";

import { defaultTheme } from "@sreetamdas/karma";
import { createHighlighterCore, normalizeTheme } from "shiki/core";
import { createJavaScriptRegexEngine } from "shiki/engine/javascript";

import { toKarmaThemeRegistration } from "@/lib/domains/shiki/theme";

import type { CodeImageLanguage } from "./-model";

type HighlightLanguage = Exclude<CodeImageLanguage, "plain">;

const languageLoaders: Record<HighlightLanguage, () => Promise<Array<LanguageRegistration>>> = {
	typescript: async () => (await import("@shikijs/langs/typescript")).default,
	tsx: async () => (await import("@shikijs/langs/tsx")).default,
	javascript: async () => (await import("@shikijs/langs/javascript")).default,
	jsx: async () => (await import("@shikijs/langs/jsx")).default,
	python: async () => (await import("@shikijs/langs/python")).default,
	json: async () => (await import("@shikijs/langs/json")).default,
	html: async () => (await import("@shikijs/langs/html")).default,
	css: async () => (await import("@shikijs/langs/css")).default,
	bash: async () => (await import("@shikijs/langs/bash")).default,
	markdown: async () => (await import("@shikijs/langs/markdown")).default,
	elixir: async () => (await import("@shikijs/langs/elixir")).default,
	sql: async () => (await import("@shikijs/langs/sql")).default,
};

let highlighterPromise: Promise<HighlighterCore> | null = null;
const languagePromises = new Map<HighlightLanguage, Promise<void>>();

function getHighlighter(): Promise<HighlighterCore> {
	highlighterPromise ??= createHighlighterCore({
		themes: [normalizeTheme(toKarmaThemeRegistration(defaultTheme, "karma"))],
		engine: createJavaScriptRegexEngine(),
	}).catch((error: unknown) => {
		highlighterPromise = null;
		throw error;
	});

	return highlighterPromise;
}

async function ensureLanguage(language: HighlightLanguage): Promise<void> {
	const pending = languagePromises.get(language);
	if (pending) return pending;

	const promise = (async () => {
		const highlighter = await getHighlighter();
		const registration = await languageLoaders[language]();
		await highlighter.loadLanguage(registration);
	})();
	languagePromises.set(language, promise);

	try {
		await promise;
	} catch (error) {
		languagePromises.delete(language);
		throw error;
	}
}

export async function highlightCode(
	code: string,
	language: CodeImageLanguage,
): Promise<Array<Array<ThemedToken>>> {
	const highlighter = await getHighlighter();
	if (language !== "plain") await ensureLanguage(language);

	return highlighter.codeToTokensBase(code, {
		lang: language === "plain" ? "text" : language,
		theme: "karma",
		tokenizeMaxLineLength: 2_000,
		tokenizeTimeLimit: 500,
	});
}
