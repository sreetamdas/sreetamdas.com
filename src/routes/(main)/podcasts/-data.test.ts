import { describe, expect, test } from "vitest";

import { PODCASTS, PODCAST_LISTENING_YEAR, STARRED_EPISODES } from "./-data";

/**
 * Guards the generated listening snapshot: subscribed shows only, ordered by
 * episodes played in PODCAST_LISTENING_YEAR (interaction date, Asia/Kolkata)
 * then title, with recent episodes already stripped of episode numbers.
 */

const EPISODE_NUMBER_PREFIX = /^\d{3,4}\s*[:,-]\s*/;
const FORMER_SHOWS = ["Reply All", "Criminal", "Office Ladies"];

const mostPlayed = PODCASTS.filter((podcast) => podcast.episodesThisYear >= 10);
const alsoPlayed = PODCASTS.filter((podcast) => podcast.episodesThisYear < 10);

describe("PODCASTS listening-year snapshot", () => {
	test("is the 2026 snapshot with unique podcast uuids", () => {
		expect(PODCAST_LISTENING_YEAR).toBe(2026);
		const uuids = PODCASTS.map((podcast) => podcast.uuid);
		expect(new Set(uuids).size).toBe(uuids.length);
		for (const podcast of PODCASTS) {
			expect(podcast.author.length).toBeGreaterThan(0);
			expect(podcast.episodesThisYear).toBeGreaterThanOrEqual(1);
			expect(podcast.title).not.toContain(" - ");
		}
	});

	test("is ordered by episodes this year descending, then title", () => {
		const expected = PODCASTS.toSorted((a, b) => {
			if (a.episodesThisYear !== b.episodesThisYear) {
				return b.episodesThisYear - a.episodesThisYear;
			}
			if (a.title < b.title) {
				return -1;
			}
			if (a.title > b.title) {
				return 1;
			}
			return 0;
		});
		expect(PODCASTS).toEqual(expected);
	});

	test("most played (>= 10 episodes) is the expected five shows with exact counts", () => {
		expect(
			mostPlayed.map((podcast) => ({
				title: podcast.title,
				episodesThisYear: podcast.episodesThisYear,
			})),
		).toEqual([
			{ title: "The Daily Brief", episodesThisYear: 232 },
			{ title: "Finshots Daily", episodesThisYear: 156 },
			{ title: "Syntax", episodesThisYear: 94 },
			{ title: "Daybreak", episodesThisYear: 43 },
			{ title: "Humans", episodesThisYear: 16 },
		]);
	});

	test("also played is the remaining shows, each with 1 to 9 episodes", () => {
		expect(mostPlayed.length + alsoPlayed.length).toBe(PODCASTS.length);
		for (const podcast of alsoPlayed) {
			expect(podcast.episodesThisYear).toBeGreaterThanOrEqual(1);
			expect(podcast.episodesThisYear).toBeLessThan(10);
		}
	});

	test("every show has 1 to 3 recent episodes with unique uuids and non-empty titles", () => {
		for (const podcast of PODCASTS) {
			expect(podcast.recentEpisodes.length).toBeGreaterThanOrEqual(1);
			expect(podcast.recentEpisodes.length).toBeLessThanOrEqual(3);
			const uuids = podcast.recentEpisodes.map((episode) => episode.uuid);
			expect(new Set(uuids).size).toBe(uuids.length);
			for (const episode of podcast.recentEpisodes) {
				expect(episode.title.trim().length).toBeGreaterThan(0);
			}
		}
	});

	test("recent episodes include finished ones recorded without playback progress", () => {
		const humans = PODCASTS.find((podcast) => podcast.title === "Humans");
		expect(humans?.recentEpisodes.map((episode) => episode.title)).toEqual([
			"Kal McRaven: You Have to Be So Delusional And Egotistical",
			"T-Pain Doesn't Forget",
			"Sam Forstag Might Be My Congressman",
		]);
	});

	test("no episode title begins with an episode number", () => {
		const episodeTitles = [
			...PODCASTS.flatMap((podcast) => podcast.recentEpisodes.map((episode) => episode.title)),
			...STARRED_EPISODES.map((episode) => episode.title),
		];
		for (const title of episodeTitles) {
			expect(EPISODE_NUMBER_PREFIX.test(title)).toBe(false);
		}
	});

	test("no former show appears anywhere in the snapshot", () => {
		const snapshot = JSON.stringify({ PODCASTS, STARRED_EPISODES });
		for (const show of FORMER_SHOWS) {
			expect(snapshot).not.toContain(show);
		}
	});
});

describe("STARRED_EPISODES", () => {
	test("has the 4 starred episodes from currently subscribed shows", () => {
		expect(STARRED_EPISODES).toHaveLength(4);
		const uuids = STARRED_EPISODES.map((episode) => episode.uuid);
		expect(new Set(uuids).size).toBe(uuids.length);
		expect([...uuids].toSorted()).toEqual(
			[
				"077f5e48-d8ef-4fd2-9707-5151520bc98c",
				"27a1d677-ac34-4c51-84a6-58f9fc98eb84",
				"60cba212-cd88-4f62-808f-e9abb24b8154",
				"dc5486f7-05ab-4b4e-b71c-4e5db9ee3453",
			].toSorted(),
		);

		const byShow = new Map<string, number>();
		for (const episode of STARRED_EPISODES) {
			expect(episode.title.trim().length).toBeGreaterThan(0);
			expect(episode.podcastTitle.length).toBeGreaterThan(0);
			byShow.set(episode.podcastTitle, (byShow.get(episode.podcastTitle) ?? 0) + 1);
		}
		expect(
			[...byShow.entries()].toSorted((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0)),
		).toEqual([
			["Search Engine", 2],
			["Syntax", 1],
			["WTF is with Nikhil Kamath", 1],
		]);
	});
});
