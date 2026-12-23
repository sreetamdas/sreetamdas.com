/**
 * Listening snapshot generated 2026-12-23 from the Pocket Casts iOS library
 * export (SJPodcast/SJEpisode) plus the server starred list.
 *
 * `progress_episodes` counts episodes with playback progress recorded;
 * `progress_hours` sums capped progress (min(playedUpTo, duration)).
 * `lastPlayed` is the newest playback-interaction date recorded for the show.
 * Tiers are derived from listening evidence only:
 * subscribed & >=25 progress episodes = core; subscribed & >=2 = listened;
 * subscribed & <=1 = dormant; unsubscribed with >=13 progress episodes or a
 * starred episode = allTime. Regenerate via
 * .agents/pocketcasts-extraction/extract.py + generate_data.py.
 */

export type PodcastTier = "core" | "listened" | "dormant" | "allTime";

export type PodcastListeningRecord = {
	uuid: string;
	title: string;
	author: string;
	tier: PodcastTier;
	subscribedSince: string | null;
	lastPlayed: string | null;
	progressEpisodes: number;
	progressHours: number;
	starredEpisodes: number;
};

export const PODCAST_LISTENING_SNAPSHOT_DATE = "2026-12-23";

/** Lifetime wall-clock listening total from Pocket Casts stats (seconds). */
export const LIFETIME_LISTENED_SECONDS = 2_573_717;

/** Seconds saved by playback features, from POST /user/stats/summary. */
export const TIME_SAVED_SECONDS = {
	variableSpeed: 1_900_390,
	trimSilence: 264_142,
	skipping: 31_725,
	autoSkipping: 18_998,
};

/** Date listening started, from POST /user/stats/summary (timesStartedAt). */
export const LISTENING_SINCE = "2018-10-11";

/** Totals across every podcast in the library export, featured or not. */
export const LIBRARY_TOTALS = {
	podcasts: 95,
	podcastsWithProgress: 81,
	progressEpisodes: 2_090,
	progressHours: 1182.6,
	starredEpisodes: 8,
};

/** Daily-listening summary from POST /user/stats/heatmap. */
export const HEATMAP_SUMMARY = {
	from: "2024-12-26",
	to: "2026-12-22",
	activeDays: 292,
	topDay: {
		date: "2026-12-06",
		seconds: 27_090,
	},
};

/** Wall-clock listening hours per month, from the Pocket Casts stats heatmap. */
export const MONTHLY_LISTENING_HOURS: { month: string; hours: number }[] = [
	{ month: "2025-01", hours: 19.9 },
	{ month: "2025-02", hours: 8.8 },
	{ month: "2025-03", hours: 11.3 },
	{ month: "2025-04", hours: 0 },
	{ month: "2025-05", hours: 14.1 },
	{ month: "2025-06", hours: 11.1 },
	{ month: "2025-07", hours: 16.9 },
	{ month: "2025-08", hours: 19.6 },
	{ month: "2025-09", hours: 24.1 },
	{ month: "2025-10", hours: 15.9 },
	{ month: "2025-11", hours: 14.4 },
	{ month: "2025-12", hours: 12.6 },
	{ month: "2026-01", hours: 10.7 },
	{ month: "2026-02", hours: 21.9 },
	{ month: "2026-03", hours: 21.9 },
	{ month: "2026-04", hours: 19.9 },
	{ month: "2026-05", hours: 17.1 },
	{ month: "2026-06", hours: 16.5 },
	{ month: "2026-07", hours: 34.0 },
	{ month: "2026-08", hours: 27.6 },
	{ month: "2026-09", hours: 21.2 },
	{ month: "2026-10", hours: 20.1 },
	{ month: "2026-11", hours: 14.9 },
	{ month: "2026-12", hours: 31.9 },
];

export const PODCASTS: PodcastListeningRecord[] = [
	{
		uuid: "fe30f8e0-3da9-0135-9028-63f4b61a9224",
		title: "Syntax - Tasty Web Development Treats",
		author: "Wes Bos, Scott Tolinski & CJ Reynolds",
		tier: "core",
		subscribedSince: "2019-02-13",
		lastPlayed: "2026-12-14",
		progressEpisodes: 780,
		progressHours: 588.5,
		starredEpisodes: 1,
	},
	{
		uuid: "c22f6160-1807-013d-e82f-02cacb2c6223",
		title: "The Daily Brief",
		author: "Zerodha",
		tier: "core",
		subscribedSince: "2025-07-09",
		lastPlayed: "2026-12-22",
		progressEpisodes: 324,
		progressHours: 128.5,
		starredEpisodes: 0,
	},
	{
		uuid: "a7137940-df08-0138-e7b7-0acc26574db2",
		title: "Finshots Daily",
		author: "Finshots",
		tier: "core",
		subscribedSince: "2026-02-02",
		lastPlayed: "2026-12-15",
		progressEpisodes: 156,
		progressHours: 21.4,
		starredEpisodes: 0,
	},
	{
		uuid: "ce31da20-5745-013b-f1e0-0acc26574db2",
		title: "Daybreak",
		author: "The Ken",
		tier: "core",
		subscribedSince: "2026-03-08",
		lastPlayed: "2026-12-15",
		progressEpisodes: 42,
		progressHours: 8.9,
		starredEpisodes: 0,
	},
	{
		uuid: "cb2108e0-8619-013a-d7f7-0acc26574db2",
		title: "Search Engine",
		author: "PJ Vogt",
		tier: "core",
		subscribedSince: "2024-09-07",
		lastPlayed: "2026-12-17",
		progressEpisodes: 26,
		progressHours: 20.1,
		starredEpisodes: 2,
	},
	{
		uuid: "262069e0-e7df-0132-0ef7-059c869cc4eb",
		title: "Economist Podcasts",
		author: "The Economist",
		tier: "listened",
		subscribedSince: "2025-07-21",
		lastPlayed: "2026-09-09",
		progressEpisodes: 16,
		progressHours: 5.7,
		starredEpisodes: 0,
	},
	{
		uuid: "4be50560-31e7-013f-6004-02fd4c4e48d1",
		title: "Humans",
		author: "Hank Green",
		tier: "listened",
		subscribedSince: "2026-06-02",
		lastPlayed: "2026-10-31",
		progressEpisodes: 13,
		progressHours: 7.2,
		starredEpisodes: 0,
	},
	{
		uuid: "c48c2ab0-3120-0138-96ec-0acc26574db2",
		title: "Simple Ken - Hosted by Kenny Sebastian",
		author: "Kenny Sebastian",
		tier: "listened",
		subscribedSince: "2025-07-06",
		lastPlayed: "2026-09-08",
		progressEpisodes: 6,
		progressHours: 5.7,
		starredEpisodes: 0,
	},
	{
		uuid: "d379a170-26df-013d-e841-02cacb2c6223",
		title: "Two by Two",
		author: "The Ken",
		tier: "listened",
		subscribedSince: "2025-07-22",
		lastPlayed: "2026-10-28",
		progressEpisodes: 6,
		progressHours: 7.4,
		starredEpisodes: 0,
	},
	{
		uuid: "40691330-1e0a-0138-9fbc-0acc26574db2",
		title: "In Focus by The Hindu",
		author: "The Hindu",
		tier: "listened",
		subscribedSince: "2025-12-18",
		lastPlayed: "2026-04-02",
		progressEpisodes: 3,
		progressHours: 1.4,
		starredEpisodes: 0,
	},
	{
		uuid: "b55ab670-1c51-013f-8f7c-0affcf9e76dd",
		title: "Subtext by Zerodha",
		author: "Zerodha",
		tier: "listened",
		subscribedSince: "2026-06-09",
		lastPlayed: "2026-09-18",
		progressEpisodes: 3,
		progressHours: 3.6,
		starredEpisodes: 0,
	},
	{
		uuid: "499e2b60-cfb2-013b-f465-0acc26574db2",
		title: "WTF is with Nikhil Kamath",
		author: "Nikhil Kamath",
		tier: "listened",
		subscribedSince: "2025-03-04",
		lastPlayed: "2026-12-17",
		progressEpisodes: 3,
		progressHours: 6.9,
		starredEpisodes: 1,
	},
	{
		uuid: "d23e1190-61af-0136-4e65-69745d675bc7",
		title: "3 Things",
		author: "Express Audio",
		tier: "dormant",
		subscribedSince: "2026-03-08",
		lastPlayed: "2026-03-09",
		progressEpisodes: 1,
		progressHours: 0.4,
		starredEpisodes: 0,
	},
	{
		uuid: "59045350-573e-013d-e880-02cacb2c6223",
		title: "The Pragmatic Engineer",
		author: "Gergely Orosz",
		tier: "dormant",
		subscribedSince: "2026-05-29",
		lastPlayed: "2026-05-29",
		progressEpisodes: 1,
		progressHours: 1.3,
		starredEpisodes: 0,
	},
	{
		uuid: "c05c9ea0-117e-013e-0d68-0269e71698d3",
		title: "The Standup with ThePrimeagen",
		author: "ThePrimeagen",
		tier: "dormant",
		subscribedSince: "2026-02-04",
		lastPlayed: "2026-08-27",
		progressEpisodes: 1,
		progressHours: 1.1,
		starredEpisodes: 0,
	},
	{
		uuid: "69937090-2d33-013e-d33f-0eeccf47baff",
		title: "Cheeky Pint",
		author: "Stripe",
		tier: "dormant",
		subscribedSince: "2026-12-13",
		lastPlayed: null,
		progressEpisodes: 0,
		progressHours: 0.0,
		starredEpisodes: 0,
	},
	{
		uuid: "680924f0-28ae-013e-d30a-0eeccf47baff",
		title: "People by WTF",
		author: "Nikhil Kamath",
		tier: "dormant",
		subscribedSince: "2025-12-05",
		lastPlayed: null,
		progressEpisodes: 0,
		progressHours: 0.0,
		starredEpisodes: 0,
	},
	{
		uuid: "ab394700-7361-0135-9034-63f4b61a9224",
		title: "The Philip DeFranco Show",
		author: "The Philip DeFranco Show",
		tier: "allTime",
		subscribedSince: null,
		lastPlayed: "2021-06-07",
		progressEpisodes: 141,
		progressHours: 30.8,
		starredEpisodes: 0,
	},
	{
		uuid: "eda33410-4f42-0132-cf00-5f4c86fd3263",
		title: "Reply All",
		author: "Gimlet",
		tier: "allTime",
		subscribedSince: null,
		lastPlayed: "2023-11-19",
		progressEpisodes: 114,
		progressHours: 62.4,
		starredEpisodes: 2,
	},
	{
		uuid: "0cc43410-1d2f-012e-0175-00163e1b201c",
		title: "99% Invisible",
		author: "Roman Mars",
		tier: "allTime",
		subscribedSince: null,
		lastPlayed: "2026-03-25",
		progressEpisodes: 70,
		progressHours: 31.3,
		starredEpisodes: 0,
	},
	{
		uuid: "39897570-6d94-0131-7809-723c91aeae46",
		title: "Criminal",
		author: "Vox Media Podcast Network",
		tier: "allTime",
		subscribedSince: null,
		lastPlayed: "2022-04-10",
		progressEpisodes: 66,
		progressHours: 26.7,
		starredEpisodes: 1,
	},
	{
		uuid: "0bf148f0-2ba2-0135-52f9-452518e2d253",
		title: "What Trump Can Teach Us About Con Law",
		author: "Roman Mars",
		tier: "allTime",
		subscribedSince: null,
		lastPlayed: "2022-06-16",
		progressEpisodes: 57,
		progressHours: 25.3,
		starredEpisodes: 0,
	},
	{
		uuid: "0d1f6c30-bb1e-0137-0dbf-0acc26574db2",
		title: "Office Ladies",
		author: "Earwolf & Jenna Fischer and Angela Kinsey",
		tier: "allTime",
		subscribedSince: null,
		lastPlayed: "2021-05-29",
		progressEpisodes: 45,
		progressHours: 48.2,
		starredEpisodes: 0,
	},
	{
		uuid: "2c4cc500-9a0f-0137-4052-0acc26574db2",
		title: "Chats with Kent C. Dodds",
		author: "Kent C. Dodds",
		tier: "allTime",
		subscribedSince: null,
		lastPlayed: "2022-02-21",
		progressEpisodes: 30,
		progressHours: 16.5,
		starredEpisodes: 0,
	},
	{
		uuid: "04700bd0-ad6b-013b-f3a9-0acc26574db2",
		title: "Hackers Incorporated",
		author: "Ben Orenstein and Adam Wathan",
		tier: "allTime",
		subscribedSince: null,
		lastPlayed: "2025-01-15",
		progressEpisodes: 18,
		progressHours: 19.6,
		starredEpisodes: 0,
	},
	{
		uuid: "94e43cd0-e085-0135-c259-7d73a919276a",
		title: "Business Wars",
		author: "Wondery",
		tier: "allTime",
		subscribedSince: null,
		lastPlayed: null,
		progressEpisodes: 14,
		progressHours: 5.1,
		starredEpisodes: 0,
	},
	{
		uuid: "7d032920-008f-0137-324e-08b04944ede4",
		title: "HLTV Confirmed - Counter-Strike Podcast",
		author: "HLTV",
		tier: "allTime",
		subscribedSince: null,
		lastPlayed: "2025-09-15",
		progressEpisodes: 13,
		progressHours: 21.1,
		starredEpisodes: 0,
	},
	{
		uuid: "cbefd110-349d-0130-d278-723c91aeae46",
		title: "The Audio Long Read",
		author: "The Guardian",
		tier: "allTime",
		subscribedSince: null,
		lastPlayed: "2026-03-08",
		progressEpisodes: 2,
		progressHours: 1.1,
		starredEpisodes: 1,
	},
];
