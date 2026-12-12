/**
 * Pure dashboard progress for /foobar: the hunt order, the required/bonus
 * split, journal filtering and the personal expedition summary. Everything
 * derives from the catalogue and the local clue log, so adding an achievement
 * moves every count without touching this file.
 */
import {
	FOOBAR_ACHIEVEMENTS,
	FOOBAR_ACHIEVEMENT_ORDER,
	FOOBAR_COMPLETION_PREREQUISITES,
	getFoobarClue,
	getFoobarStars,
	type FoobarAchievement,
} from "./catalog";
import { type FoobarDataType } from "./store";

const DAY_MS = 24 * 60 * 60 * 1_000;

/** Tier order, minus the summit and minus optional bonuses: the actual hunt. */
export const FOOBAR_HUNT_ORDER: ReadonlyArray<FoobarAchievement> = FOOBAR_ACHIEVEMENT_ORDER.filter(
	(achievement) => FOOBAR_COMPLETION_PREREQUISITES.includes(achievement),
);

function isBonusAchievement(achievement: FoobarAchievement): boolean {
	const metadata = FOOBAR_ACHIEVEMENTS[achievement];
	return "optional" in metadata && metadata.optional === true;
}

export type FoobarProgressSummary = {
	requiredFound: number;
	requiredTotal: number;
	bonusFound: number;
	bonusTotal: number;
	summitFound: boolean;
	nextPrerequisite: FoobarAchievement | undefined;
	nextBonus: FoobarAchievement | undefined;
	prerequisitesComplete: boolean;
};

export function getFoobarProgressSummary(
	completed: ReadonlyArray<FoobarAchievement>,
): FoobarProgressSummary {
	const requiredTotal = FOOBAR_COMPLETION_PREREQUISITES.length;
	const requiredFound = FOOBAR_COMPLETION_PREREQUISITES.filter((achievement) =>
		completed.includes(achievement),
	).length;
	const bonusAchievements = FOOBAR_ACHIEVEMENT_ORDER.filter(isBonusAchievement);
	const bonusFound = bonusAchievements.filter((achievement) =>
		completed.includes(achievement),
	).length;
	const summitFound = completed.includes("completed");
	const nextPrerequisite = FOOBAR_HUNT_ORDER.find(
		(achievement) => !completed.includes(achievement),
	);
	const nextBonus = bonusAchievements.find((achievement) => !completed.includes(achievement));

	return {
		requiredFound,
		requiredTotal,
		bonusFound,
		bonusTotal: bonusAchievements.length,
		summitFound,
		nextPrerequisite,
		nextBonus,
		prerequisitesComplete: nextPrerequisite === undefined,
	};
}

export type FoobarJournalFilter = "all" | "remaining" | "found";

export function filterFoobarJournal(
	achievements: ReadonlyArray<FoobarAchievement>,
	completed: ReadonlyArray<FoobarAchievement>,
	filter: FoobarJournalFilter,
): Array<FoobarAchievement> {
	if (filter === "found")
		return achievements.filter((achievement) => completed.includes(achievement));
	if (filter === "remaining")
		return achievements.filter((achievement) => !completed.includes(achievement));
	return [...achievements];
}

export type FoobarExpeditionSummary = {
	startedAt: number | null;
	finishedAt: number | null;
	elapsedDays: number | null;
	hintsOpened: number;
	gold: number;
	silver: number;
};

export function getFoobarExpeditionSummary(
	progress: Pick<FoobarDataType, "completed" | "clues_seen">,
	savedFinish: number | null = null,
): FoobarExpeditionSummary {
	const timestamps = progress.clues_seen.flatMap((clue) =>
		typeof clue.seen_at === "number" ? [clue.seen_at] : [],
	);
	const startedAt = timestamps.length > 0 ? Math.min(...timestamps) : null;
	const finishedEntry = progress.clues_seen.find(
		({ id }) => id === FOOBAR_ACHIEVEMENTS.completed.completion.id,
	);
	const finishedAt = savedFinish ?? finishedEntry?.seen_at ?? null;
	const elapsedDays =
		startedAt !== null && finishedAt !== null
			? Math.max(0, Math.floor((finishedAt - startedAt) / DAY_MS))
			: null;
	const hintsOpened = progress.clues_seen.filter(
		(clue) => getFoobarClue(clue.id)?.kind === "hint",
	).length;
	const stars = Object.values(getFoobarStars(progress));

	return {
		startedAt,
		finishedAt,
		elapsedDays,
		hintsOpened,
		gold: stars.filter((star) => star === "gold").length,
		silver: stars.filter((star) => star === "silver").length,
	};
}
