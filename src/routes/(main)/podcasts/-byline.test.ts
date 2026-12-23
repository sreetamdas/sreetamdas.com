import { describe, expect, test } from "vitest";

import { getByline } from "./-byline";

describe("getByline", () => {
	test("credits the author when the title doesn't name them", () => {
		expect(getByline({ title: "Two by Two", author: "The Ken" })).toBe(" by The Ken");
	});

	test("is empty when the title already names the author", () => {
		expect(getByline({ title: "Subtext by Zerodha", author: "Zerodha" })).toBe("");
	});
});
