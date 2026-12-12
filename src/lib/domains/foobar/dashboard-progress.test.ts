import { describe, expect, test } from "vitest";

import {
	FOOBAR_ACHIEVEMENT_ORDER,
	FOOBAR_ACHIEVEMENTS,
	FOOBAR_COMPLETION_PREREQUISITES,
	isFoobarAchievement,
	type FoobarAchievement,
} from "./catalog";
import {
	FOOBAR_HUNT_ORDER,
	filterFoobarJournal,
	getFoobarExpeditionSummary,
	getFoobarProgressSummary,
} from "./dashboard-progress";

describe("Foobar dashboard progress", () => {
	test("hunts prerequisites only, in tier order", () => {
		expect([...FOOBAR_HUNT_ORDER]).toEqual(
			FOOBAR_ACHIEVEMENT_ORDER.filter((achievement) =>
				FOOBAR_COMPLETION_PREREQUISITES.includes(achievement),
			),
		);
		expect(FOOBAR_HUNT_ORDER).not.toContain("completed");
		expect(FOOBAR_HUNT_ORDER).not.toContain("campfire");
	});

	test("splits required finds from bonuses and keeps the summit out of the count", () => {
		const bonusTotal = Object.keys(FOOBAR_ACHIEVEMENTS).filter(
			(achievement) =>
				isFoobarAchievement(achievement) &&
				"optional" in FOOBAR_ACHIEVEMENTS[achievement] &&
				FOOBAR_ACHIEVEMENTS[achievement].optional,
		).length;

		const summary = getFoobarProgressSummary(["unlocked", "headers"]);

		expect(summary.requiredTotal).toBe(FOOBAR_COMPLETION_PREREQUISITES.length);
		expect(summary.requiredFound).toBe(2);
		expect(summary.bonusTotal).toBe(bonusTotal);
		expect(summary.bonusFound).toBe(0);
		expect(summary.summitFound).toBe(false);
		expect(summary.prerequisitesComplete).toBe(false);
		expect(summary.nextPrerequisite).toBeDefined();
		expect(FOOBAR_COMPLETION_PREREQUISITES).toContain(summary.nextPrerequisite);
	});

	test("celebrates the summit without claiming every bonus", () => {
		const summary = getFoobarProgressSummary([...FOOBAR_COMPLETION_PREREQUISITES, "completed"]);

		expect(summary.requiredFound).toBe(summary.requiredTotal);
		expect(summary.prerequisitesComplete).toBe(true);
		expect(summary.nextPrerequisite).toBeUndefined();
		expect(summary.summitFound).toBe(true);
		expect(summary.bonusFound).toBe(0);
		expect(summary.nextBonus).toBe("empires");
	});

	test("filters the journal to remaining or found discoveries", () => {
		const completed: Array<FoobarAchievement> = ["unlocked", "headers"];

		expect(filterFoobarJournal(FOOBAR_HUNT_ORDER, completed, "remaining")).toEqual(
			FOOBAR_HUNT_ORDER.filter((achievement) => !completed.includes(achievement)),
		);
		expect(filterFoobarJournal(FOOBAR_HUNT_ORDER, completed, "found")).toEqual(
			FOOBAR_HUNT_ORDER.filter((achievement) => completed.includes(achievement)),
		);
		expect(filterFoobarJournal(FOOBAR_HUNT_ORDER, completed, "all")).toEqual([
			...FOOBAR_HUNT_ORDER,
		]);
	});
});

describe("Foobar expedition summary", () => {
	test("starts empty before anything is recorded", () => {
		expect(getFoobarExpeditionSummary({ completed: [], clues_seen: [] })).toEqual({
			startedAt: null,
			finishedAt: null,
			elapsedDays: null,
			hintsOpened: 0,
			gold: 0,
			silver: 0,
		});
	});

	test("derives start, finish, elapsed days, hints and stars from the clue log", () => {
		const dayMs = 24 * 60 * 60 * 1_000;
		const start = Date.UTC(2026, 0, 1);
		const finish = start + 3 * dayMs + 60 * 60 * 1_000;

		const summary = getFoobarExpeditionSummary({
			completed: ["unlocked", "headers", "completed"],
			clues_seen: [
				{ id: "headers:hint:1", seen_at: start + 1_000 },
				{ id: "unlocked:completed", seen_at: start },
				{ id: "headers:completed", seen_at: start + dayMs },
				{ id: "completed:completed", seen_at: finish },
			],
		});

		expect(summary.startedAt).toBe(start);
		expect(summary.finishedAt).toBe(finish);
		expect(summary.elapsedDays).toBe(3);
		expect(summary.hintsOpened).toBe(1);
		// unlocked found with no hints is gold, headers with a hint is silver,
		// and the summit itself is gold when no summit hint was opened.
		expect(summary.gold).toBe(2);
		expect(summary.silver).toBe(1);
	});

	test("leaves legacy undated finishes without an elapsed span", () => {
		const summary = getFoobarExpeditionSummary({
			completed: ["unlocked", "completed"],
			clues_seen: [
				{ id: "unlocked:completed", seen_at: null },
				{ id: "completed:completed", seen_at: null },
			],
		});

		expect(summary.startedAt).toBeNull();
		expect(summary.finishedAt).toBeNull();
		expect(summary.elapsedDays).toBeNull();
		expect(summary.gold).toBe(2);
	});
});
