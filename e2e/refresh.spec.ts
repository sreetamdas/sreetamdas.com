import { expect, test } from "@playwright/test";

import { getFoobarRewardPath } from "../src/lib/domains/foobar/codes";

test("the homepage defers the hunt notification and its icons until a discovery", async ({
	page,
}) => {
	const requests: string[] = [];
	page.on("request", (request) => requests.push(request.url()));
	await page.goto("/");
	await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");
	expect(requests.filter((url) => /\/(AchievementReveal|flags)(?:[-.]|$)/.test(url))).toEqual([]);
});

test("mobile header targets fit a fingertip and long headings fit the page", async ({ page }) => {
	await page.setViewportSize({ width: 320, height: 720 });
	await page.goto("/newsletter");
	for (const control of await page.locator("header :is(button,a):visible").all()) {
		const box = await control.boundingBox();
		expect(box?.width).toBeGreaterThanOrEqual(44);
		expect(box?.height).toBeGreaterThanOrEqual(44);
	}
	for (const url of [
		"/newsletter",
		"/workshop",
		"/museum",
		"/keebs",
		"/about",
		"/blog",
		"/",
		"/blog/chameleon-text",
		"/stats",
	]) {
		await page.goto(url);
		await page.evaluate(() => document.fonts.ready);
		expect.soft(await page.evaluate(() => document.documentElement.scrollWidth), url).toBe(320);
	}
	await expect(page.locator("footer").getByRole("link", { name: "Workshop" })).toHaveAttribute(
		"href",
		"/workshop",
	);
});

test("retired sandbox leaves an address and a real Gone response", async ({ request }) => {
	const response = await request.get("/sandbox");
	expect(response.status()).toBe(410);
	expect(await response.text()).toContain(getFoobarRewardPath("gone"));
});
