import { describe, expect, test } from "vitest";

import {
	calculateExportSize,
	CODE_IMAGE_LANGUAGES,
	createDefaultDraft,
	MAX_CODE_LENGTH,
	MAX_EXPORT_AREA,
	MAX_EXPORT_DIMENSION,
	parseCodeImageDraft,
	sanitizeDownloadFilename,
} from "./-model";

describe("code-image draft model", () => {
	test("exposes the curated language set", () => {
		expect(CODE_IMAGE_LANGUAGES.map((language) => language.id)).toEqual([
			"typescript",
			"tsx",
			"javascript",
			"jsx",
			"python",
			"json",
			"html",
			"css",
			"bash",
			"markdown",
			"elixir",
			"sql",
			"plain",
		]);
	});

	test("accepts a valid persisted draft", () => {
		const draft = createDefaultDraft();
		expect(parseCodeImageDraft(draft)).toEqual(draft);
	});

	test("rejects malformed and oversized drafts", () => {
		const draft = createDefaultDraft();
		expect(parseCodeImageDraft(null)).toBeNull();
		expect(parseCodeImageDraft({ ...draft, language: "ruby" })).toBeNull();
		expect(parseCodeImageDraft({ ...draft, scale: 4 })).toBeNull();
		expect(parseCodeImageDraft({ ...draft, padding: 12 })).toBeNull();
		expect(parseCodeImageDraft({ ...draft, code: "x".repeat(MAX_CODE_LENGTH + 1) })).toBeNull();
	});

	test("normalizes an empty filename", () => {
		const draft = createDefaultDraft();
		expect(parseCodeImageDraft({ ...draft, filename: "   " })?.filename).toBe("snippet.ts");
	});
});

describe("code-image export helpers", () => {
	test("calculates the actual 1x and 2x output dimensions", () => {
		expect(calculateExportSize(640, 420, 1)).toEqual({ width: 640, height: 420, error: null });
		expect(calculateExportSize(640, 420, 2)).toEqual({ width: 1280, height: 840, error: null });
		expect(calculateExportSize(10.6, 10.6, 2)).toEqual({ width: 21, height: 21, error: null });
	});

	test("rejects dimensions and canvas areas beyond the safe bounds", () => {
		expect(calculateExportSize(0, 100, 1).error).toBe("Measuring the image…");
		expect(calculateExportSize(MAX_EXPORT_DIMENSION, 10, 2).error).toContain("too large");
		expect(calculateExportSize(MAX_EXPORT_DIMENSION, MAX_EXPORT_DIMENSION, 1).error).toContain(
			"safe canvas area",
		);
		expect(MAX_EXPORT_AREA).toBe(16_000_000);
	});

	test("creates safe PNG download names", () => {
		expect(sanitizeDownloadFilename("../../my snippet.ts")).toBe("my-snippet.ts.png");
		expect(sanitizeDownloadFilename("already.png")).toBe("already.png");
		expect(sanitizeDownloadFilename("   ")).toBe("karma-snippet.png");
	});
});
