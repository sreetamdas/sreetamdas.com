import { describe, expect, test } from "vitest";

import {
	HEATMAP_SUMMARY,
	LIFETIME_LISTENED_SECONDS,
	LIBRARY_TOTALS,
	LISTENING_SINCE,
	MONTHLY_LISTENING_HOURS,
	PODCASTS,
	TIME_SAVED_SECONDS,
} from "./-data";

/**
 * Guards the documented tier rule in -data.ts: placement must stay derivable
 * from listening evidence alone (progress episodes / starred), with each
 * tier ordered by progress descending.
 */
describe("PODCASTS listening snapshot", () => {
	test("has unique podcast uuids", () => {
		const uuids = PODCASTS.map((record) => record.uuid);
		expect(new Set(uuids).size).toBe(uuids.length);
	});

	test("core tier is subscribed shows with at least 25 progress episodes", () => {
		for (const record of PODCASTS.filter((entry) => entry.tier === "core")) {
			expect(record.subscribedSince).not.toBeNull();
			expect(record.progressEpisodes).toBeGreaterThanOrEqual(25);
		}
	});

	test("dormant tier is subscribed shows with at most 1 progress episode", () => {
		for (const record of PODCASTS.filter((entry) => entry.tier === "dormant")) {
			expect(record.subscribedSince).not.toBeNull();
			expect(record.progressEpisodes).toBeLessThanOrEqual(1);
		}
	});

	test("all-time tier is unsubscribed shows with heavy history or a starred episode", () => {
		for (const record of PODCASTS.filter((entry) => entry.tier === "allTime")) {
			expect(record.subscribedSince).toBeNull();
			expect(record.progressEpisodes >= 13 || record.starredEpisodes > 0).toBe(true);
		}
	});

	test("records are ordered by progress episodes descending within each tier", () => {
		for (const tier of ["core", "listened", "dormant", "allTime"] as const) {
			const counts = PODCASTS.filter((entry) => entry.tier === tier).map(
				(entry) => entry.progressEpisodes,
			);
			expect(counts).toEqual(counts.toSorted((a, b) => b - a));
		}
	});
});

describe("library totals and stats summary constants", () => {
	test("library totals cover all 95 entries in the export", () => {
		expect(LIBRARY_TOTALS).toEqual({
			podcasts: 95,
			podcastsWithProgress: 81,
			progressEpisodes: 2090,
			progressHours: 1182.6,
			starredEpisodes: 8,
		});
	});

	test("time saved breakdown and listening start match the stats summary", () => {
		expect(TIME_SAVED_SECONDS).toEqual({
			variableSpeed: 1_900_390,
			trimSilence: 264_142,
			skipping: 31_725,
			autoSkipping: 18_998,
		});
		expect(LISTENING_SINCE).toBe("2018-10-11");
		expect(LIFETIME_LISTENED_SECONDS).toBe(2_573_717);
	});

	test("heatmap summary matches the captured range and top day", () => {
		expect(HEATMAP_SUMMARY).toEqual({
			from: "2024-12-26",
			to: "2026-12-22",
			activeDays: 292,
			topDay: { date: "2026-12-06", seconds: 27_090 },
		});
	});

	test("every record carries a lastPlayed date or null", () => {
		for (const record of PODCASTS) {
			expect(record.lastPlayed === null || /^\d{4}-\d{2}-\d{2}$/.test(record.lastPlayed)).toBe(
				true,
			);
		}
		const syntax = PODCASTS.find((record) => record.title.startsWith("Syntax"));
		expect(syntax?.lastPlayed).toBe("2026-12-14");
		const dailyBrief = PODCASTS.find((record) => record.title === "The Daily Brief");
		expect(dailyBrief?.lastPlayed).toBe("2026-12-22");
	});
});

describe("MONTHLY_LISTENING_HOURS", () => {
	test("covers two years of months with non-negative hours", () => {
		expect(MONTHLY_LISTENING_HOURS).toHaveLength(24);
		for (const entry of MONTHLY_LISTENING_HOURS) {
			expect(entry.hours).toBeGreaterThanOrEqual(0);
		}
		expect(MONTHLY_LISTENING_HOURS[0]?.month).toBe("2025-01");
		expect(MONTHLY_LISTENING_HOURS.at(-1)?.month).toBe("2026-12");
	});
});
