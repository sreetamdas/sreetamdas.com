import { describe, expect, test } from "vitest";

import { MONTHLY_LISTENING_HOURS, PODCASTS } from "./-data";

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
