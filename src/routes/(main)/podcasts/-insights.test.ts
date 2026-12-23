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
import {
	audioThroughRatio,
	audioThroughSeconds,
	averageMinutesPerEpisode,
	barWidthPercent,
	buildWaterfall,
	formatCount,
	formatDayMonth,
	formatDaysHours,
	formatDaysHoursLong,
	formatDaysHoursWords,
	formatWholeDays,
	formatFullDate,
	formatHours,
	formatHoursMinutes,
	formatMinutes,
	formatMonthYear,
	formatMonthYearLong,
	getLedgerScales,
	getMonthlyInsights,
	getTopShowsByProgressHours,
	getYearAverages,
	inclusiveDays,
	sharePercent,
	summarizeTopShows,
	totalTimeSavedSeconds,
} from "./-insights";

/**
 * Guards every derived figure shown on /podcasts against the brief's
 * expected values, so a data or derivation change cannot silently
 * rewrite the page's claims.
 */
describe("lifetime listening and time saved", () => {
	test("listened total formats as 29d 18h from October 2018", () => {
		expect(formatDaysHours(LIFETIME_LISTENED_SECONDS)).toBe("29d 18h");
		expect(formatDaysHoursLong(LIFETIME_LISTENED_SECONDS)).toBe("29 days and 18 hours");
		expect(formatDaysHoursWords(LIFETIME_LISTENED_SECONDS)).toBe("29 days 18 hours");
		expect(formatMonthYearLong(LISTENING_SINCE)).toBe("October 2018");
	});

	test("saved total is 2,215,255 seconds", () => {
		expect(totalTimeSavedSeconds(TIME_SAVED_SECONDS)).toBe(2_215_255);
		expect(formatDaysHours(totalTimeSavedSeconds(TIME_SAVED_SECONDS))).toBe("25d 15h");
	});

	test("audio got through is listened plus saved, about 55d 10h at about 1.86x", () => {
		expect(audioThroughSeconds(LIFETIME_LISTENED_SECONDS, TIME_SAVED_SECONDS)).toBe(
			LIFETIME_LISTENED_SECONDS + 2_215_255,
		);
		expect(
			formatDaysHours(audioThroughSeconds(LIFETIME_LISTENED_SECONDS, TIME_SAVED_SECONDS)),
		).toBe("55d 10h");
		expect(
			formatWholeDays(audioThroughSeconds(LIFETIME_LISTENED_SECONDS, TIME_SAVED_SECONDS)),
		).toBe("55 days");
		expect(formatWholeDays(86_400)).toBe("1 day");
		expect(audioThroughRatio(LIFETIME_LISTENED_SECONDS, TIME_SAVED_SECONDS)).toBeCloseTo(1.86, 2);
	});

	test("individual saved segments format as documented", () => {
		expect(formatDaysHours(TIME_SAVED_SECONDS.variableSpeed)).toBe("21d 23h");
		expect(formatDaysHours(TIME_SAVED_SECONDS.trimSilence)).toBe("3d 1h");
		expect(formatDaysHours(TIME_SAVED_SECONDS.skipping + TIME_SAVED_SECONDS.autoSkipping)).toBe(
			"14h",
		);
	});

	test("waterfall rows are contiguous on one shared scale totalling 100%", () => {
		const rows = buildWaterfall(LIFETIME_LISTENED_SECONDS, TIME_SAVED_SECONDS);
		expect(rows.map((row) => row.key)).toEqual(["listened", "speed", "trim", "skipping", "audio"]);
		expect(rows[0]?.startPercent).toBe(0);
		for (let index = 1; index < 4; index += 1) {
			const previous = rows[index - 1];
			const current = rows[index];
			expect(previous).toBeDefined();
			expect(current).toBeDefined();
			if (previous && current) {
				expect(current.startPercent).toBeCloseTo(previous.startPercent + previous.widthPercent, 6);
			}
		}
		const segmentWidth = rows.slice(0, 4).reduce((sum, row) => sum + row.widthPercent, 0);
		expect(segmentWidth).toBeCloseTo(100, 6);
		expect(rows[4]?.startPercent).toBe(0);
		expect(rows[4]?.widthPercent).toBe(100);
		expect(rows[4]?.label).toBe("Audio covered");
		expect(rows[4]?.seconds).toBe(
			audioThroughSeconds(LIFETIME_LISTENED_SECONDS, TIME_SAVED_SECONDS),
		);
		expect(rows[3]?.seconds).toBe(TIME_SAVED_SECONDS.skipping + TIME_SAVED_SECONDS.autoSkipping);
	});
});

describe("top shows by progress hours", () => {
	test("top five match the documented hours and order", () => {
		const top = getTopShowsByProgressHours(PODCASTS, 5);
		expect(top.map((record) => record.title)).toEqual([
			"Syntax - Tasty Web Development Treats",
			"The Daily Brief",
			"Reply All",
			"Office Ladies",
			"99% Invisible",
		]);
		expect(top.map((record) => record.progressHours)).toEqual([588.5, 128.5, 62.4, 48.2, 31.3]);
	});

	test("top five are about 73% and the Syntax share is about 50%", () => {
		const summary = summarizeTopShows(PODCASTS, LIBRARY_TOTALS);
		expect(summary.topHours).toBeCloseTo(858.9, 1);
		expect(summary.topSharePercent).toBeCloseTo(72.6, 1);
		expect(Math.round(summary.topSharePercent)).toBe(73);
		const syntax = summary.topShows[0];
		expect(syntax).toBeDefined();
		if (syntax) {
			expect(sharePercent(syntax.progressHours, LIBRARY_TOTALS.progressHours)).toBeCloseTo(49.8, 1);
			expect(Math.round(sharePercent(syntax.progressHours, LIBRARY_TOTALS.progressHours))).toBe(50);
		}
	});

	test("other 76 shows are about 324 hours, about 27%", () => {
		const summary = summarizeTopShows(PODCASTS, LIBRARY_TOTALS);
		expect(summary.restShowCount).toBe(76);
		expect(summary.restHours).toBeCloseTo(323.7, 1);
		expect(Math.round(summary.restHours)).toBe(324);
		expect(summary.restSharePercent).toBeCloseTo(27.4, 1);
		expect(Math.round(summary.restSharePercent)).toBe(27);
	});

	test("featured shows are 28 of 95 in the library", () => {
		expect(PODCASTS).toHaveLength(28);
		expect(LIBRARY_TOTALS.podcasts).toBe(95);
		expect(LIBRARY_TOTALS.podcastsWithProgress).toBe(81);
		expect(LIBRARY_TOTALS.progressEpisodes).toBe(2090);
		expect(LIBRARY_TOTALS.progressHours).toBeCloseTo(1182.6, 1);
		expect(LIBRARY_TOTALS.starredEpisodes).toBe(8);
	});
});

describe("monthly listening", () => {
	test("peak is July 2026 at 34.0 hours", () => {
		const insights = getMonthlyInsights(MONTHLY_LISTENING_HOURS);
		expect(insights.peak).toEqual({ month: "2026-07", hours: 34 });
	});

	test("the only zero month is April 2025", () => {
		const insights = getMonthlyInsights(MONTHLY_LISTENING_HOURS);
		expect(insights.zeroMonths).toEqual([{ month: "2025-04", hours: 0 }]);
	});

	test("year averages are 14.1h for 2025 and 20.5h for 2026 Jan to Nov", () => {
		const insights = getMonthlyInsights(MONTHLY_LISTENING_HOURS);
		expect(insights.average2025).toBeCloseTo(14.1, 1);
		expect(insights.average2026JanToNov).toBeCloseTo(20.5, 1);
		const averages = getYearAverages(MONTHLY_LISTENING_HOURS);
		expect(averages).toHaveLength(2);
		expect(averages[0]?.label).toBe("2025 average");
		expect(averages[0]?.hours).toBeCloseTo(14.1, 1);
		expect(averages[1]?.label).toBe("2026 Jan–Nov average");
		expect(averages[1]?.hours).toBeCloseTo(20.5, 1);
	});

	test("heatmap footnote figures format as documented", () => {
		expect(HEATMAP_SUMMARY.activeDays).toBe(292);
		expect(HEATMAP_SUMMARY.topDay.date).toBe("2026-12-06");
		expect(formatHoursMinutes(HEATMAP_SUMMARY.topDay.seconds)).toBe("7h 31m");
		expect(formatMonthYear(HEATMAP_SUMMARY.topDay.date)).toBe("Dec 2026");
	});
});

describe("show ledger scales and averages", () => {
	test("average minutes per played episode matches documented values", () => {
		const byTitle = new Map(PODCASTS.map((record) => [record.title, record]));
		const expected: [string, number][] = [
			["Syntax - Tasty Web Development Treats", 45],
			["The Daily Brief", 24],
			["Finshots Daily", 8],
			["WTF is with Nikhil Kamath", 138],
		];
		for (const [title, minutes] of expected) {
			const record = byTitle.get(title);
			expect(record, title).toBeDefined();
			if (record) {
				expect(Math.round(averageMinutesPerEpisode(record))).toBe(minutes);
			}
		}
	});

	test("average minutes is zero when no episodes were played", () => {
		expect(averageMinutesPerEpisode({ progressEpisodes: 0, progressHours: 0 })).toBe(0);
	});

	test("ledger scales are the maxima across featured shows", () => {
		const featured = PODCASTS.filter((record) => record.tier !== "dormant");
		const scales = getLedgerScales(featured);
		expect(scales.maxEpisodes).toBe(780);
		expect(scales.maxHours).toBeCloseTo(588.5, 1);
		expect(scales.maxAverageMinutes).toBeCloseTo(138, 0);
	});

	test("bar widths are linear with a minimum visible sliver and zero for zero", () => {
		expect(barWidthPercent(780, 780)).toBe(100);
		expect(barWidthPercent(390, 780)).toBe(50);
		expect(barWidthPercent(1, 780)).toBe(2);
		expect(barWidthPercent(0, 780)).toBe(0);
	});
});

describe("formatting", () => {
	test("counts use thousands separators", () => {
		expect(formatCount(2090)).toBe("2,090");
		expect(formatCount(1183)).toBe("1,183");
		expect(formatCount(95)).toBe("95");
	});

	test("progress hours keep one decimal", () => {
		expect(formatHours(588.5)).toBe("588.5h");
		expect(formatHours(48.2)).toBe("48.2h");
	});

	test("minute numerals are rounded whole minutes", () => {
		expect(formatMinutes(45.27)).toBe("45 min");
		expect(formatMinutes(138)).toBe("138 min");
	});

	test("day and short month format for the partial December label", () => {
		expect(formatDayMonth("2026-12-22")).toBe("22 Dec");
		expect(formatDayMonth("2026-12-06")).toBe("6 Dec");
	});

	test("heatmap range spans 727 days inclusive", () => {
		expect(inclusiveDays(HEATMAP_SUMMARY.from, HEATMAP_SUMMARY.to)).toBe(727);
	});

	test("snapshot date prints in full", () => {
		expect(formatFullDate("2026-12-23")).toBe("23 December 2026");
	});
});
