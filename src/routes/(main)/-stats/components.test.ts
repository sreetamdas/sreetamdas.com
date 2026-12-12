import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, test } from "vitest";

import { createEmptyStats } from "@/lib/domains/Analytics/shared";

import { DashboardControls, StatsContent } from "./components";

function renderStatsContent(
	status: "ready" | "unavailable" | "missing-config",
	period: "7d" | "30d" = "30d",
) {
	return renderToStaticMarkup(
		createElement(StatsContent, {
			stats: createEmptyStats(status, "sreetamdas-com-prod", period),
		}),
	);
}

describe("StatsContent availability gating", () => {
	test("hides metrics and charts when analytics is unavailable", () => {
		const html = renderStatsContent("unavailable", "30d");

		expect(html).toContain("not reachable");
		expect(html).not.toContain("Visitors");
		expect(html).not.toContain("Daily visitors");
		expect(html).not.toContain("Top pages");
	});

	test("hides metrics and charts when analytics is missing config", () => {
		const html = renderStatsContent("missing-config", "30d");

		expect(html).toContain("not configured");
		expect(html).not.toContain("Visitors");
		expect(html).not.toContain("Daily visitors");
	});

	test("preserves genuine ready zero data instead of hiding it", () => {
		const html = renderStatsContent("ready", "30d");

		expect(html).toContain("Visitors");
		expect(html).toContain("Daily visitors");
		expect(html).toContain("No page data yet.");
	});

	test("offers a 7d recovery link when a non-7d window is unavailable", () => {
		const html = renderStatsContent("unavailable", "30d");

		expect(html).toContain("/stats?period=7d");
	});

	test("keeps period navigation with 30d active", () => {
		const html = renderToStaticMarkup(createElement(DashboardControls, { activePeriod: "30d" }));

		expect(html).toContain("/stats?period=7d");
		expect(html).toContain("/stats?period=30d");
		expect(html).toContain('aria-current="page"');
	});
});
