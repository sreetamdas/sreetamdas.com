/**
 * Pure state and validation for the code-image tool. The draft is deliberately
 * bounded: it lives in localStorage, never in a URL, and never leaves the tab.
 */

export type CodeImageScale = 1 | 2;
export type CodeImageLanguage =
	| "typescript"
	| "tsx"
	| "javascript"
	| "jsx"
	| "python"
	| "json"
	| "html"
	| "css"
	| "bash"
	| "markdown"
	| "elixir"
	| "sql"
	| "plain";

export type CodeImageDraft = {
	code: string;
	filename: string;
	language: CodeImageLanguage;
	lineNumbers: boolean;
	padding: number;
	scale: CodeImageScale;
};

export const CODE_IMAGE_STORAGE_KEY = "sreetamdas:code-image:draft";
export const MAX_CODE_LENGTH = 20_000;
export const MAX_FILENAME_LENGTH = 80;
export const MIN_PADDING = 16;
export const MAX_PADDING = 96;
export const MAX_EXPORT_DIMENSION = 4096;
export const MAX_EXPORT_AREA = 16_000_000;

export const CODE_IMAGE_LANGUAGES: ReadonlyArray<{
	id: CodeImageLanguage;
	label: string;
}> = [
	{ id: "typescript", label: "TypeScript" },
	{ id: "tsx", label: "TSX" },
	{ id: "javascript", label: "JavaScript" },
	{ id: "jsx", label: "JSX" },
	{ id: "python", label: "Python" },
	{ id: "json", label: "JSON" },
	{ id: "html", label: "HTML" },
	{ id: "css", label: "CSS" },
	{ id: "bash", label: "Bash" },
	{ id: "markdown", label: "Markdown" },
	{ id: "elixir", label: "Elixir" },
	{ id: "sql", label: "SQL" },
	{ id: "plain", label: "Plain text" },
];

export const DEFAULT_CODE = `type Snippet = {
	name: string
	theme: "dark"
}

const palette = ["#FC618D", "#5AD4E6", "#7BD88F"]

export function describe(name: string, theme: Snippet["theme"]) {
	return \`\${name} looks sharp in Karma \${theme}.\`
}`;

export const CODE_IMAGE_BLANK_EXPORT_MESSAGE = "Add some code to enable PNG export.";

export const CODE_IMAGE_EXTENSION_TO_LANGUAGE: Readonly<Record<string, CodeImageLanguage>> = {
	ts: "typescript",
	mts: "typescript",
	cts: "typescript",
	tsx: "tsx",
	js: "javascript",
	mjs: "javascript",
	cjs: "javascript",
	jsx: "jsx",
	py: "python",
	json: "json",
	html: "html",
	htm: "html",
	css: "css",
	sh: "bash",
	bash: "bash",
	md: "markdown",
	markdown: "markdown",
	ex: "elixir",
	exs: "elixir",
	sql: "sql",
	txt: "plain",
};

export function hasCodeImageContent(code: string): boolean {
	return code.trim().length > 0;
}

export function getCodeImageFilenameExtension(filename: string): string | null {
	const trimmed = filename.trim();
	if (trimmed.length === 0) return null;
	const basename = trimmed.split(/[\\/]/).pop() ?? "";
	const dotIndex = basename.lastIndexOf(".");
	if (dotIndex <= 0 || dotIndex === basename.length - 1) return null;
	const extension = basename.slice(dotIndex + 1).toLowerCase();
	return /^[a-z0-9]+$/.test(extension) ? extension : null;
}

export function inferCodeImageLanguageFromFilename(filename: string): CodeImageLanguage | null {
	const extension = getCodeImageFilenameExtension(filename);
	if (extension === null || !Object.hasOwn(CODE_IMAGE_EXTENSION_TO_LANGUAGE, extension))
		return null;
	return CODE_IMAGE_EXTENSION_TO_LANGUAGE[extension] ?? null;
}

export function createDefaultDraft(): CodeImageDraft {
	return {
		code: DEFAULT_CODE,
		filename: "snippet.ts",
		language: "typescript",
		lineNumbers: true,
		padding: 48,
		scale: 1,
	};
}

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function isCodeImageLanguage(value: unknown): value is CodeImageLanguage {
	return (
		typeof value === "string" && CODE_IMAGE_LANGUAGES.some((language) => language.id === value)
	);
}

export function isCodeImageScale(value: unknown): value is CodeImageScale {
	return value === 1 || value === 2;
}

export function parseCodeImageDraft(value: unknown): CodeImageDraft | null {
	if (!isRecord(value)) return null;

	const { code, filename, language, lineNumbers, padding, scale } = value;
	if (
		typeof code !== "string" ||
		code.length > MAX_CODE_LENGTH ||
		typeof filename !== "string" ||
		filename.length > MAX_FILENAME_LENGTH ||
		!isCodeImageLanguage(language) ||
		typeof lineNumbers !== "boolean" ||
		typeof padding !== "number" ||
		!Number.isInteger(padding) ||
		padding < MIN_PADDING ||
		padding > MAX_PADDING ||
		!isCodeImageScale(scale)
	) {
		return null;
	}

	return {
		code,
		filename: filename.trim() || "snippet.ts",
		language,
		lineNumbers,
		padding,
		scale,
	};
}

export function loadCodeImageDraft(): CodeImageDraft {
	if (typeof window === "undefined") return createDefaultDraft();

	try {
		const stored = window.localStorage.getItem(CODE_IMAGE_STORAGE_KEY);
		if (stored === null) return createDefaultDraft();
		const parsed: unknown = JSON.parse(stored);
		return parseCodeImageDraft(parsed) ?? createDefaultDraft();
	} catch {
		return createDefaultDraft();
	}
}

export function saveCodeImageDraft(draft: CodeImageDraft): boolean {
	if (typeof window === "undefined") return false;

	try {
		window.localStorage.setItem(CODE_IMAGE_STORAGE_KEY, JSON.stringify(draft));
		return true;
	} catch {
		return false;
	}
}

export function clearCodeImageDraft(): boolean {
	if (typeof window === "undefined") return false;

	try {
		window.localStorage.removeItem(CODE_IMAGE_STORAGE_KEY);
		return true;
	} catch {
		return false;
	}
}

export function calculateExportSize(
	width: number,
	height: number,
	scale: CodeImageScale,
): { width: number; height: number; error: string | null } {
	if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
		return { width: 0, height: 0, error: "Measuring the image…" };
	}

	const outputWidth = Math.floor(width * scale);
	const outputHeight = Math.floor(height * scale);
	if (outputWidth > MAX_EXPORT_DIMENSION || outputHeight > MAX_EXPORT_DIMENSION) {
		return {
			width: outputWidth,
			height: outputHeight,
			error: "This image is too large. Shorten the snippet, reduce padding, or use 1×.",
		};
	}
	if (outputWidth * outputHeight > MAX_EXPORT_AREA) {
		return {
			width: outputWidth,
			height: outputHeight,
			error: "This image exceeds the safe canvas area. Shorten the snippet or use 1×.",
		};
	}

	return { width: outputWidth, height: outputHeight, error: null };
}

export function sanitizeDownloadFilename(filename: string): string {
	const safe = filename
		.trim()
		.replace(/[^a-zA-Z0-9._-]+/g, "-")
		.replace(/^[.-]+|[.-]+$/g, "")
		.slice(0, MAX_FILENAME_LENGTH);
	const stem = safe || "karma-snippet";
	return stem.toLowerCase().endsWith(".png") ? stem : `${stem}.png`;
}
