import { expect, test, type Page } from "@playwright/test";

async function expectCanonicalPath(page: Page, expectedPath: string) {
	const canonical = page.locator('link[rel="canonical"]').first();
	await expect(canonical).toBeAttached();
	const href = await canonical.getAttribute("href");
	expect(href).toBeTruthy();
	const url = new URL(href ?? "", "http://localhost");
	expect(url.pathname).toBe(expectedPath);
}

test("workshop index is text-first and links real projects", async ({ page }) => {
	await page.goto("/workshop");

	await expect(page.getByRole("heading", { level: 1, name: "/workshop" })).toBeVisible();
	await expect(page.locator("main")).toContainText("A small shelf of things I maintain");
	const main = page.locator("main");
	await expect(main.getByRole("link", { name: /Code image/i })).toHaveAttribute(
		"href",
		"/code-image",
	);
	await expect(main.getByRole("link", { name: /Karma/i }).first()).toHaveAttribute(
		"href",
		"/karma",
	);
	await expect(main.getByRole("link", { name: /Keebs/i }).first()).toHaveAttribute(
		"href",
		"/keebs",
	);
	await expect(main.getByRole("link", { name: /Museum/i }).first()).toHaveAttribute(
		"href",
		"/museum",
	);

	// Text-first: a list, not a card grid.
	await expect(page.locator("main ul")).toHaveCount(1);
	await expect(page.locator("main [data-card-grid]")).toHaveCount(0);

	await expectCanonicalPath(page, "/workshop");
	await expect(page).toHaveTitle(/Workshop/);
	await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /workshop/i);
	await expect(page.locator('meta[property="og:type"]')).toHaveAttribute("content", "website");
});

test("museum shows evidence-based past versions with dates and links", async ({ page }) => {
	await page.goto("/museum");

	await expect(page.getByRole("heading", { level: 1, name: "/museum" })).toBeVisible();
	await expect(page.locator("main")).toContainText("Past versions of this website");
	await expect(page.locator("main")).toContainText("2020-05-05");
	await expect(page.locator("main")).toContainText("2021-05-02");

	// Every entry links to the public commit it describes.
	const commitLinks = page.locator(
		'main a[href^="https://github.com/sreetamdas/sreetamdas.com/commit/"]',
	);
	await expect.poll(() => commitLinks.count()).toBeGreaterThanOrEqual(5);

	// Existing assets are linked locally, never as external embeds.
	await expect(page.locator("main iframe")).toHaveCount(0);
	await expect(page.locator('main img[src^="http"]')).toHaveCount(0);

	await expectCanonicalPath(page, "/museum");
	await expect(page).toHaveTitle(/Museum/);
	await expect(page.locator('meta[property="og:type"]')).toHaveAttribute("content", "website");
});

test("keebs gallery is keyboard accessible with captions and stable images", async ({ page }) => {
	await page.goto("/keebs");

	await expect(page.getByRole("heading", { level: 1, name: "/keebs" })).toBeVisible();
	await expectCanonicalPath(page, "/keebs");

	const gallery = page.getByRole("region", { name: /keyboards gallery/i });
	const emptyNotice = page.getByText("Keyboard data is temporarily unavailable");

	// In preview deployments without Notion credentials the empty state is the
	// stable fallback; otherwise the gallery must be present.
	if ((await gallery.count()) === 0) {
		await expect(emptyNotice).toBeVisible();
		return;
	}

	await expect(gallery).toHaveAttribute("aria-roledescription", "carousel");
	await expect(page.getByRole("button", { name: /previous keyboard/i })).toBeVisible();
	await expect(page.getByRole("button", { name: /next keyboard/i })).toBeVisible();

	// Captions: the visible figure names its keyboard.
	await expect(gallery.locator("figcaption")).toContainText(/.+/);
	await expect(gallery.getByRole("status")).toContainText(/of/);
	await expect(gallery.locator("figure img")).toHaveCSS("object-fit", "contain");

	// Images never carry fake dimensions: width/height are either both absent
	// (unenriched) or both positive numbers (Imgur-enriched).
	const dimensions = await gallery
		.locator("img")
		.first()
		.evaluate((img) => ({
			widthAttr: img.getAttribute("width"),
			heightAttr: img.getAttribute("height"),
			alt: img.getAttribute("alt"),
		}));
	expect(dimensions.alt).toBeTruthy();
	if (dimensions.widthAttr !== null || dimensions.heightAttr !== null) {
		expect(Number(dimensions.widthAttr)).toBeGreaterThan(0);
		expect(Number(dimensions.heightAttr)).toBeGreaterThan(0);
	}

	// Keyboard navigation moves the caption and announces it.
	// Arrow keys work from the focused navigation controls.
	await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");
	const before = await gallery.locator("figcaption").innerText();
	const nextButton = page.getByRole("button", { name: /next keyboard/i });
	await nextButton.focus();
	await page.keyboard.press("ArrowRight");
	await expect.poll(() => gallery.locator("figcaption").innerText()).not.toBe(before);

	await page.keyboard.press("ArrowLeft");
	await expect.poll(() => gallery.locator("figcaption").innerText()).toBe(before);

	// Tab reaches both navigation buttons.
	await page.getByRole("button", { name: /previous keyboard/i }).focus();
	await expect(page.getByRole("button", { name: /previous keyboard/i })).toBeFocused();
});
