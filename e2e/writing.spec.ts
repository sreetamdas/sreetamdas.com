import { expect, test } from "@playwright/test";

/**
 * Writing routes: homepage, blog archive + article, about, newsletter.
 * Text-first, no cards / terminal / generic hero.
 */

test("homepage reads like a personal README: intro, selected writing, projects", async ({
	page,
}) => {
	await page.goto("/");

	await expect(page.getByRole("heading", { level: 1, name: /Hey, I'm Sreetam!/ })).toBeVisible();

	// Intro keeps authentic copy.
	await expect(page.locator("main")).toContainText("senior software tinkerer");

	// Selected real writing.
	const writingHeading = page.getByRole("heading", { name: "Selected writing" });
	await expect(writingHeading).toBeVisible();
	await expect(
		page.locator("main").getByRole("link", { name: "Creating a chameleon text effect" }),
	).toBeVisible();
	await expect(
		page.locator("main").getByRole("link", { name: /All writing|More writing|Browse all/i }),
	).toBeVisible();

	// Actual projects, text links only — no cards.
	const projectsHeading = page.getByRole("heading", { name: "Projects" });
	await expect(projectsHeading).toBeVisible();
	await expect(page.getByRole("link", { name: /Karma/ }).first()).toBeVisible();
	await expect(page.locator('main a[href="/code-image"]').first()).toBeVisible();
	await expect(page.locator('main a[href="/keebs"]').first()).toBeVisible();

	// Public stats link.
	await expect(page.locator('main a[href="/stats"]').first()).toBeVisible();

	// No cards, terminal chrome, or generic hero CTA.
	await expect(page.locator("main [data-testid='project-card']")).toHaveCount(0);
	await expect(page.locator("main pre.terminal, main [data-terminal]")).toHaveCount(0);

	// Hidden Foobar entrance is preserved.
	await expect(page.getByTestId("Ⅹ")).toBeAttached();
});

test("blog archive groups by year with readable dates", async ({ page }) => {
	await page.goto("/blog");

	await expect(page.getByRole("heading", { level: 1, name: "/blog" })).toBeVisible();

	// Year groupings for scanning.
	await expect(page.getByRole("heading", { level: 2, name: "2021" })).toBeVisible();
	await expect(page.getByRole("heading", { level: 2, name: "2020" })).toBeVisible();

	// Real post with machine-readable date.
	const chameleonLink = page.getByRole("link", { name: "Creating a chameleon text effect" });
	await expect(chameleonLink).toBeVisible();
	const article = page.locator("article", { has: chameleonLink });
	await expect(article.locator("time").first()).toHaveAttribute("datetime", /.+/);
	await expect(article).toContainText("min read");
});

test("blog article keeps measure and offers prev/next navigation", async ({ page }) => {
	await page.goto("/blog/chameleon-text");

	await expect(
		page.getByRole("heading", { level: 1, name: "Creating a chameleon text effect" }),
	).toBeVisible();
	await expect(page.locator("main")).toContainText("Here's how I did it.");

	// Readable measure.
	const articleBody = page.locator("main article").first();
	await expect(articleBody).toBeVisible();

	// Navigation back and between posts.
	await expect(page.getByRole("link", { name: /back to \/blog|all writing/i })).toBeVisible();
	const moreWriting = page.getByRole("navigation", { name: /more writing/i });
	await expect(moreWriting).toBeVisible();
	await expect(moreWriting.getByRole("link").first()).toBeVisible();
});

test("about page lists clear text links and keeps hidden entrance", async ({ page }) => {
	await page.goto("/about");

	await expect(page.getByRole("heading", { level: 1, name: "/about" })).toBeVisible();
	await expect(page.locator("main")).toContainText(
		"You can check me out on the following platforms:",
	);

	// Clear labeled links alongside the icon row.
	await expect(page.locator('main a[href="https://github.com/sreetamdas"]').first()).toBeVisible();
	await expect(page.getByRole("link", { name: "GitHub — code and open source" })).toBeVisible();
	await expect(page.locator('main a[href="mailto:sreetam@sreetamdas.com"]').first()).toBeVisible();

	await expect(page.getByTestId("Ⅹ")).toBeAttached();
});

test("newsletter index and issue are clear about what the newsletter is", async ({ page }) => {
	await page.goto("/newsletter");

	await expect(page.getByRole("heading", { level: 1, name: "/newsletter" })).toBeVisible();
	await expect(page.locator("main")).toContainText(/Curated links/i);
	await expect(page.locator("main")).toContainText(/mechanical keyboards/i);

	const firstIssue = page.locator("main article").first();
	await expect(firstIssue.locator("time").first()).toBeVisible();

	const readLink = firstIssue.getByRole("link", { name: /read issue|#\d+/i }).first();
	if ((await readLink.count()) > 0) {
		await readLink.click();
		await expect(page).toHaveURL(/\/newsletter\//);
		await expect(
			page.getByRole("link", { name: /back to \/newsletter|all issues/i }).first(),
		).toBeVisible();
	}
});
