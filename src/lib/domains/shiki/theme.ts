/**
 * Convert the Karma package's VS Code theme shape into Shiki's registration
 * shape. Kept pure so the static renderer and browser editor share exactly the
 * same token colors without sharing a highlighter instance or bundle.
 */
import type { ThemeRegistration } from "shiki";

type KarmaTheme = {
	name: string;
	type: string;
	semanticHighlighting: boolean;
	semanticTokenColors: Record<string, unknown>;
	colors: Record<string, string>;
	tokenColors: unknown;
};

type TokenColorRule = {
	scope: Array<string>;
	settings: { fontStyle: string; foreground?: string; background?: string };
};

function toTokenColorRules(value: unknown): Array<TokenColorRule> {
	if (!Array.isArray(value)) return [];

	const entries: Array<unknown> = value;
	return entries.flatMap((entry) => {
		if (typeof entry !== "object" || entry === null) return [];
		if (!("scope" in entry) || !("settings" in entry)) return [];

		const scope = Array.isArray(entry.scope)
			? entry.scope.filter((part: unknown): part is string => typeof part === "string")
			: typeof entry.scope === "string"
				? [entry.scope]
				: [];

		if (scope.length === 0 || typeof entry.settings !== "object" || entry.settings === null) {
			return [];
		}

		const fontStyle =
			"fontStyle" in entry.settings && typeof entry.settings.fontStyle === "string"
				? entry.settings.fontStyle
				: "";
		const foreground =
			"foreground" in entry.settings && typeof entry.settings.foreground === "string"
				? entry.settings.foreground
				: undefined;
		const background =
			"background" in entry.settings && typeof entry.settings.background === "string"
				? entry.settings.background
				: undefined;

		return [{ scope, settings: { fontStyle, foreground, background } }];
	});
}

export function toKarmaThemeRegistration(
	theme: KarmaTheme,
	name = theme.name.toLowerCase(),
): ThemeRegistration {
	const semanticTokenColors: Record<string, string> = {};
	for (const [scope, color] of Object.entries(theme.semanticTokenColors)) {
		if (typeof color === "string") {
			semanticTokenColors[scope] = color;
		} else if (
			typeof color === "object" &&
			color !== null &&
			"foreground" in color &&
			typeof color.foreground === "string"
		) {
			semanticTokenColors[scope] = color.foreground;
		}
	}

	return {
		name,
		displayName: theme.name,
		semanticHighlighting: theme.semanticHighlighting,
		semanticTokenColors,
		colors: theme.colors,
		type: theme.type === "dark" ? "dark" : "light",
		tokenColors: toTokenColorRules(theme.tokenColors),
	};
}
