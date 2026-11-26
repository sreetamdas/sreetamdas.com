import { defaultTheme, lightTheme } from "@sreetamdas/karma";
import { describe, expect, test } from "vitest";

import { toKarmaThemeRegistration } from "./theme";

describe("Karma Shiki theme registration", () => {
	test("registers distinct dark and light theme names", () => {
		const dark = toKarmaThemeRegistration(defaultTheme, "karma");
		const light = toKarmaThemeRegistration(lightTheme, "karma-light");

		expect(dark.name).toBe("karma");
		expect(light.name).toBe("karma-light");
		expect(dark.type).toBe("dark");
		expect(light.type).toBe("light");
		expect(dark.colors?.["editor.background"]).toBe("#0A0E14");
		expect(light.colors?.["editor.background"]).toBe("#FFFFFF");
	});

	test("preserves semantic token colors and token rules", () => {
		const theme = toKarmaThemeRegistration(defaultTheme);
		expect(theme.semanticTokenColors?.function).toBe("#7BD88F");
		expect(theme.tokenColors?.length).toBeGreaterThan(0);
	});
});
