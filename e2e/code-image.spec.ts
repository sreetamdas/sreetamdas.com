import { expect, test, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";

import { CODE_IMAGE_STORAGE_KEY } from "../src/routes/(pure)/code-image/-model";

async function waitForEditor(page: Page) {
	const editor = page.getByRole("textbox", { name: "Code", exact: true });
	await expect(editor).toBeVisible();
	await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");
	await expect(page.getByRole("status", { name: "Export status" })).not.toContainText(
		"Highlighting",
		{ timeout: 20_000 },
	);
	return editor;
}

function pngDimensions(buffer: Buffer) {
	return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) };
}

test.beforeEach(async ({ page }) => {
	await page.addInitScript(() => {
		const key = "code-image:e2e-initialized";
		if (window.sessionStorage.getItem(key) === "true") return;
		window.localStorage.clear();
		window.sessionStorage.setItem(key, "true");
	});
});

test("renders the public shell and all curated controls", async ({ page }) => {
	await page.goto("/code-image");

	await expect(page.getByRole("heading", { level: 1, name: "Code, in Karma." })).toBeVisible();
	await expect(page).toHaveTitle(/Code Image/);
	await expect(page.locator('link[rel="canonical"]').first()).toHaveAttribute(
		"href",
		/\/code-image$/,
	);
	await expect(page.locator('meta[name="description"]')).toHaveAttribute(
		"content",
		/locally in your browser/i,
	);
	await expect(page.locator("footer")).toContainText("Code image");

	const editor = await waitForEditor(page);
	await expect(editor).toHaveValue(/type Snippet/);
	await expect(page.getByLabel("Language").locator("option")).toHaveCount(13);
	await expect(page.locator(".code-image-line-number")).not.toHaveCount(0);
	await expect(page.getByRole("figure", { name: "Code image preview" })).toBeVisible();
	await expect(page.getByText("Theme", { exact: true })).toHaveCount(0);
});

test("edits, escapes, switches settings, and restores the local draft", async ({ page }) => {
	await page.goto("/code-image");
	const editor = await waitForEditor(page);
	const code = '<script>alert("local")</script>\nconst safe = true';
	await editor.fill(code);
	await page.getByLabel("Language").selectOption("html");
	await page.getByLabel("Filename").fill("demo");
	await page.getByRole("switch", { name: "Line numbers" }).click();
	await page.getByLabel("Padding").focus();
	await page.getByLabel("Padding").press("ArrowRight");
	await page.getByLabel("Padding").press("ArrowRight");

	await expect(page.locator(".code-image-preview")).toContainText(
		'<script>alert("local")</script>',
	);
	await expect(page.locator(".code-image-preview script")).toHaveCount(0);
	await expect(page.locator(".code-image-line-number")).toHaveCount(0);
	await expect(page.getByLabel("Padding")).toHaveValue("64");
	await expect(page.getByRole("button", { name: "Copy", exact: true })).toBeEnabled();

	await page.waitForTimeout(350);
	await page.reload();
	const restoredEditor = await waitForEditor(page);
	await expect(restoredEditor).toHaveValue(code);
	await expect(page.getByLabel("Filename")).toHaveValue("demo");
	await expect(page.getByLabel("Language")).toHaveValue("html");
	await expect(page.getByLabel("Padding")).toHaveValue("64");
	await expect(page.getByRole("switch", { name: "Line numbers" })).not.toBeChecked();
});

test("clears persisted code immediately and restores an empty draft", async ({ page }) => {
	await page.goto("/code-image");
	const editor = await waitForEditor(page);
	await editor.fill("const value = 1");
	await expect
		.poll(() => page.evaluate((key) => window.localStorage.getItem(key), CODE_IMAGE_STORAGE_KEY))
		.not.toBeNull();

	await page.getByRole("button", { name: "Clear", exact: true }).click();
	await expect(editor).toHaveValue("");
	expect(
		await page.evaluate((key) => window.localStorage.getItem(key), CODE_IMAGE_STORAGE_KEY),
	).toBeNull();
	await expect(page.getByRole("button", { name: "Copy", exact: true })).toBeDisabled();
	await expect(page.getByRole("button", { name: "Save PNG" })).toBeDisabled();
	await expect(page.getByRole("status", { name: "Export status" })).toContainText(/add some code/i);

	await page.waitForTimeout(350);
	await page.reload();
	const restoredEditor = await waitForEditor(page);
	await expect(restoredEditor).toHaveValue("");
	await expect(page.getByRole("button", { name: "Save PNG" })).toBeDisabled();
});

test("supports keyboard indentation and aligns the caret with the code column", async ({
	page,
}) => {
	await page.goto("/code-image");
	const editor = await waitForEditor(page);
	await editor.fill("const value = 1");
	await editor.evaluate((element: HTMLTextAreaElement) => {
		element.focus();
		element.setSelectionRange(0, 0);
	});
	await editor.press("Tab");
	await expect(editor).toHaveValue("  const value = 1");
	await editor.press("Shift+Tab");
	await expect(editor).toHaveValue("const value = 1");

	const offset = await page.evaluate(() => {
		const textarea = document.querySelector<HTMLTextAreaElement>(".code-image-textarea");
		const content = document.querySelector<HTMLElement>(".code-image-line-content");
		if (!textarea || !content) return null;
		const textareaBounds = textarea.getBoundingClientRect();
		const contentBounds = content.getBoundingClientRect();
		return Math.abs(
			textareaBounds.left +
				Number.parseFloat(window.getComputedStyle(textarea).paddingLeft) -
				contentBounds.left,
		);
	});
	expect(offset).not.toBeNull();
	expect(offset).toBeLessThanOrEqual(1);

	await editor.press("Escape");
	await expect(editor).not.toBeFocused();
});

test("downloads a real full-frame PNG at the displayed dimensions", async ({ page }) => {
	await page.setViewportSize({ width: 1280, height: 900 });
	await page.goto("/code-image");
	await waitForEditor(page);
	await page.getByLabel("Filename").fill("test-snippet");
	await page.getByLabel("PNG scale").selectOption("2");

	const dimensionsText = await page.getByText(/\d[\d,]* × \d[\d,]* px/).textContent();
	const match = dimensionsText?.match(/([\d,]+) × ([\d,]+) px/);
	expect(match).not.toBeNull();
	const expectedWidth = Number(match?.[1].replaceAll(",", ""));
	const expectedHeight = Number(match?.[2].replaceAll(",", ""));

	const downloadPromise = page.waitForEvent("download");
	await page.getByRole("button", { name: "Save PNG" }).click();
	const download = await downloadPromise;
	expect(download.suggestedFilename()).toBe("test-snippet.png");
	expect(await download.failure()).toBeNull();
	const path = await download.path();
	if (!path) throw new Error("The PNG download did not produce a file.");
	const buffer = await readFile(path);
	expect(buffer.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");
	expect(pngDimensions(buffer)).toEqual({ width: expectedWidth, height: expectedHeight });
});

test("keeps the exported frame atomic while capture is pending", async ({ page }) => {
	await page.setViewportSize({ width: 1280, height: 900 });
	await page.goto("/code-image");
	await waitForEditor(page);
	await page.getByLabel("Filename").fill("atomic-snippet");
	await page.getByLabel("PNG scale").selectOption("2");
	const dimensionsText = await page.getByText(/\d[\d,]* × \d[\d,]* px/).textContent();
	const match = dimensionsText?.match(/([\d,]+) × ([\d,]+) px/);
	expect(match).not.toBeNull();
	const expectedWidth = Number(match?.[1].replaceAll(",", ""));
	const expectedHeight = Number(match?.[2].replaceAll(",", ""));

	await page.route("**/assets/dist-*.js", async (route) => {
		await new Promise((resolve) => setTimeout(resolve, 750));
		await route.continue();
	});
	const downloadPromise = page.waitForEvent("download");
	await page.getByRole("button", { name: "Save PNG" }).click();

	await expect(page.getByLabel("Filename")).toBeDisabled();
	await expect(page.getByLabel("Language")).toBeDisabled();
	await expect(page.getByLabel("Padding")).toBeDisabled();
	await expect(page.getByRole("textbox", { name: "Code", exact: true })).toHaveAttribute(
		"readonly",
		"",
	);
	await page.waitForTimeout(200);
	await expect(page.getByLabel("Filename")).toHaveValue("atomic-snippet");
	await expect(page.getByLabel("Padding")).toHaveValue("48");

	const download = await downloadPromise;
	expect(download.suggestedFilename()).toBe("atomic-snippet.png");
	const path = await download.path();
	if (!path) throw new Error("The PNG download did not produce a file.");
	expect(pngDimensions(await readFile(path))).toEqual({
		width: expectedWidth,
		height: expectedHeight,
	});
});

test.describe("clipboard export", () => {
	test("copies PNG bytes to the real Chromium clipboard", async ({ page, browserName }) => {
		test.skip(browserName !== "chromium", "Chromium exposes clipboard readback in Playwright.");
		await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
		await page.goto("/code-image");
		await waitForEditor(page);
		await page.getByRole("button", { name: "Copy", exact: true }).click();
		await expect(page.getByRole("status", { name: "Export status" })).toContainText(
			"copied to the clipboard",
		);

		const types = await page.evaluate(async () => {
			const items = await navigator.clipboard.read();
			return items[0]?.types ?? [];
		});
		expect(types).toContain("image/png");
	});

	test("downloads the PNG when clipboard write rejects", async ({ page }) => {
		await page.goto("/code-image");
		await waitForEditor(page);
		await page.evaluate(() => {
			Object.defineProperty(navigator, "clipboard", {
				configurable: true,
				value: {
					write: () => Promise.reject(new Error("Clipboard blocked for test.")),
				},
			});
		});

		const downloadPromise = page.waitForEvent("download");
		await page.getByRole("button", { name: "Copy", exact: true }).click();
		await expect(page.getByRole("status", { name: "Export status" })).toContainText(
			"downloaded instead",
		);
		const download = await downloadPromise;
		expect(download.suggestedFilename()).toBe("snippet.ts.png");
	});
});

test("keeps the editor and settings usable on a narrow viewport", async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await page.goto("/code-image");
	const editor = await waitForEditor(page);
	await editor.fill("def hello(name):\n    return f'Hello, {name}!'");
	await page.getByLabel("Language").selectOption("python");
	await expect(page.getByRole("button", { name: "Save PNG" })).toBeVisible();
	await expect(page.getByRole("heading", { name: "Snippet settings" })).toBeVisible();

	await expect
		.poll(() =>
			page.locator(".code-image-preview").evaluate((preview) => {
				const rows = Array.from(preview.querySelectorAll(".code-image-line"));
				return rows.slice(1).every((row, rowIndex) => {
					const previousContent = rows[rowIndex]?.querySelector(".code-image-line-content");
					const number = row.querySelector(".code-image-line-number");
					if (!(previousContent instanceof HTMLElement) || !(number instanceof HTMLElement)) {
						return true;
					}
					return (
						number.getBoundingClientRect().top >= previousContent.getBoundingClientRect().bottom - 1
					);
				});
			}),
		)
		.toBe(true);

	const overflows = await page.evaluate(
		() => document.documentElement.scrollWidth > window.innerWidth,
	);
	expect(overflows).toBe(false);
});

test("disables export for blank snippets with a useful message", async ({ page }) => {
	await page.goto("/code-image");
	const editor = await waitForEditor(page);
	await editor.fill("   \n\t  ");
	await expect(page.getByRole("button", { name: "Copy", exact: true })).toBeDisabled();
	await expect(page.getByRole("button", { name: "Save PNG" })).toBeDisabled();
	await expect(page.getByRole("status", { name: "Export status" })).toContainText(/add some code/i);

	await editor.fill("const value = 1");
	await expect(page.getByRole("button", { name: "Copy", exact: true })).toBeEnabled();
	await expect(page.getByRole("button", { name: "Save PNG" })).toBeEnabled();
});

test("infers language from filename extensions but keeps manual override", async ({ page }) => {
	await page.goto("/code-image");
	await waitForEditor(page);

	await page.getByLabel("Filename").fill("hello.py");
	await expect(page.getByLabel("Language")).toHaveValue("python");

	await page.getByLabel("Language").selectOption("typescript");
	await expect(page.getByLabel("Language")).toHaveValue("typescript");

	await page.getByLabel("Filename").fill("hello-2.py");
	await expect(page.getByLabel("Language")).toHaveValue("typescript");

	await page.getByLabel("Filename").fill("hello-2.js");
	await expect(page.getByLabel("Language")).toHaveValue("javascript");

	await page.getByLabel("Filename").fill("notes.txt");
	await expect(page.getByLabel("Language")).toHaveValue("plain");
});

test("places export controls before the preview on a 320px viewport", async ({ page }) => {
	await page.setViewportSize({ width: 320, height: 844 });
	await page.goto("/code-image");
	await waitForEditor(page);
	await page.getByLabel("Filename").fill("mobile-check.ts");

	const saveButton = page.getByRole("button", { name: "Save PNG" });
	const preview = page.getByRole("figure", { name: "Code image preview" });
	await expect(saveButton).toBeVisible();
	await expect(preview).toBeVisible();

	const positions = await page.evaluate(() => {
		const button = document.querySelector<HTMLButtonElement>(
			".code-image-export-actions button:last-of-type, .code-image-export-bar button:last-of-type",
		);
		const save = Array.from(document.querySelectorAll("button")).find((element) =>
			element.textContent?.includes("Save PNG"),
		);
		const figure = document.querySelector("figure.code-image-frame");
		const target = save ?? button;
		if (!(target instanceof HTMLElement) || !(figure instanceof HTMLElement)) return null;
		return {
			buttonTop: target.getBoundingClientRect().top + window.scrollY,
			figureTop: figure.getBoundingClientRect().top + window.scrollY,
			tabOrder: (() => {
				const order: Array<string> = [];
				for (const element of document.querySelectorAll(
					".code-image-export-bar button, .code-image-export-bar select, .code-image-frame textarea",
				)) {
					if (element instanceof HTMLElement) {
						order.push(
							element.tagName.toLowerCase() +
								":" +
								(element.textContent?.trim().slice(0, 12) ??
									element.getAttribute("aria-label") ??
									""),
						);
					}
				}
				return order;
			})(),
		};
	});
	expect(positions).not.toBeNull();
	expect(positions?.buttonTop ?? Number.MAX_SAFE_INTEGER).toBeLessThan(positions?.figureTop ?? 0);

	const overflows = await page.evaluate(
		() => document.documentElement.scrollWidth > window.innerWidth,
	);
	expect(overflows).toBe(false);

	const dimensions = await page.getByText(/\d[\d,]* × \d[\d,]* px/).boundingBox();
	expect(dimensions).not.toBeNull();
});

test("does not load the editor or capture dependency on the home page", async ({ page }) => {
	const requests: Array<string> = [];
	page.on("request", (request) => requests.push(request.url()));
	await page.goto("/", { waitUntil: "networkidle" });

	await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
	expect(requests.some((url) => url.includes("modern-screenshot"))).toBe(false);
	expect(requests.some((url) => url.includes("/code-image/-editor"))).toBe(false);
	expect(requests.some((url) => url.includes("@shikijs/langs"))).toBe(false);
	expect(
		requests.some(
			(url) =>
				!url.includes("/jsx-runtime-") &&
				/\/assets\/(typescript|tsx|javascript|jsx|python|json|html|css|bash|markdown|elixir|sql)-/.test(
					url,
				),
		),
	).toBe(false);
});
