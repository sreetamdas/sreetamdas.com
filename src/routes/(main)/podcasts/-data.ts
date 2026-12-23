/**
 * Listening-year snapshot generated from the Pocket Casts iOS library
 * export (SJPodcast/SJEpisode). Generated file: never hand-edit it;
 * regenerate via .agents/pocketcasts-extraction/extract.py +
 * generate_data.py.
 *
 * `episodesThisYear` counts episodes whose last playback interaction
 * date falls in PODCAST_LISTENING_YEAR (Asia/Kolkata) for currently
 * subscribed shows. A show is listed only if it has a heard episode
 * that year (finished, or >= 50% played); `recentEpisodes` are its 3 most
 * recently interacted heard episodes. Show titles are the text before
 * " - "; episode titles have any leading episode number stripped.
 * `STARRED_EPISODES` are keyed by episode uuid in extract.py (the DB
 * has no starred flag) and limited to currently subscribed shows.
 */

export type RecentEpisode = {
	uuid: string;
	title: string;
};

export type PodcastRecord = {
	uuid: string;
	title: string;
	author: string;
	episodesThisYear: number;
	recentEpisodes: RecentEpisode[];
};

export type StarredEpisode = {
	uuid: string;
	title: string;
	podcastTitle: string;
};

export const PODCAST_LISTENING_YEAR = 2026;

export const PODCASTS: PodcastRecord[] = [
	{
		uuid: "c22f6160-1807-013d-e82f-02cacb2c6223",
		title: "The Daily Brief",
		author: "Zerodha",
		episodesThisYear: 232,
		recentEpisodes: [
			{
				uuid: "c942cef5-ac6a-4d40-9529-3ad858130087",
				title: "The ebbs and flows of India’s irrigation story",
			},
			{
				uuid: "a4462d89-0eaa-4745-a52a-d8781a35949a",
				title: "The Indian states that solar is forgetting",
			},
			{
				uuid: "368e4ab0-1a73-4b4f-9faf-0672f3ad7377",
				title: "The agro-mutual fund that crashed and burned",
			},
		],
	},
	{
		uuid: "a7137940-df08-0138-e7b7-0acc26574db2",
		title: "Finshots Daily",
		author: "Finshots",
		episodesThisYear: 156,
		recentEpisodes: [
			{
				uuid: "a7c12798-36bc-4f98-8a35-1b0b981b4349",
				title: "Did Indian companies betray the government?",
			},
			{
				uuid: "8efef23c-ce98-4229-8093-e08991cde473",
				title: "As we prepare for 6G, has 5G even paid off?",
			},
			{
				uuid: "16384dee-3b0a-4f88-9368-e97531d3dea0",
				title: "Why did COP31 fail?",
			},
		],
	},
	{
		uuid: "fe30f8e0-3da9-0135-9028-63f4b61a9224",
		title: "Syntax",
		author: "Wes Bos, Scott Tolinski & CJ Reynolds",
		episodesThisYear: 94,
		recentEpisodes: [
			{
				uuid: "d231723c-85fb-4c93-964c-82f5b58a4c1f",
				title: "Can we still be proud of what we build?",
			},
			{
				uuid: "aff98171-0190-4d6c-ac1c-518cc37f29e3",
				title: "Write Once, Deploy Everywhere",
			},
			{
				uuid: "e36418f6-7e65-4fb0-bd0a-2242cbead9fc",
				title: "What’s in Our Home Lab",
			},
		],
	},
	{
		uuid: "ce31da20-5745-013b-f1e0-0acc26574db2",
		title: "Daybreak",
		author: "The Ken",
		episodesThisYear: 43,
		recentEpisodes: [
			{
				uuid: "6d4f4f68-c75c-43aa-ada1-5e68d522d640",
				title: "India has more rice than it can eat. So why is rice getting so expensive?",
			},
			{
				uuid: "9d22b05b-dfd2-4720-9e5a-a87d57a9124a",
				title: "India's senior-care boom has a people problem",
			},
			{
				uuid: "e6ccdb39-5614-4906-9c48-5f882cfcab6d",
				title: "How the chief of staff became the executive assistant’s cooler cousin",
			},
		],
	},
	{
		uuid: "4be50560-31e7-013f-6004-02fd4c4e48d1",
		title: "Humans",
		author: "Hank Green",
		episodesThisYear: 16,
		recentEpisodes: [
			{
				uuid: "bec30614-44e0-4dfe-8c39-8a94c7212952",
				title: "Kal McRaven: You Have to Be So Delusional And Egotistical",
			},
			{
				uuid: "2e8c0c27-9fea-4033-921a-05b6c16ad3fc",
				title: "T-Pain Doesn't Forget",
			},
			{
				uuid: "061ec487-3197-47b9-9eac-5a8bf1cf0ba5",
				title: "Sam Forstag Might Be My Congressman",
			},
		],
	},
	{
		uuid: "d379a170-26df-013d-e841-02cacb2c6223",
		title: "Two by Two",
		author: "The Ken",
		episodesThisYear: 6,
		recentEpisodes: [
			{
				uuid: "50cca9ac-cdd6-49e1-909d-5e0633fcf555",
				title: "Connecting 110 Dots (Season Finale)",
			},
			{
				uuid: "c3f447f0-07ab-483e-bcf7-2446724fd43f",
				title: "Nykaa would rather be premium than be fourth",
			},
			{
				uuid: "8d43fe16-c567-4317-846c-494e0610367c",
				title: "Ather's Rs 1 lakh scooter walks into TVS and Bajaj's market",
			},
		],
	},
	{
		uuid: "40691330-1e0a-0138-9fbc-0acc26574db2",
		title: "In Focus by The Hindu",
		author: "The Hindu",
		episodesThisYear: 3,
		recentEpisodes: [
			{
				uuid: "46a71d0f-3fe3-4605-a67d-b60a001cd75e",
				title: "Has gold lost its safe haven status?",
			},
			{
				uuid: "3200dec8-9655-40c7-984a-8c464895c7a5",
				title: "In Focus-Parley | Is the Artificial Intelligence boom a bubble?",
			},
			{
				uuid: "99e9e58d-ff07-4589-aab2-3605067d4e54",
				title:
					"Strait of Hormuz Crisis: How the U.S.-Israel attacks on Iran impacts global oil supply",
			},
		],
	},
	{
		uuid: "c48c2ab0-3120-0138-96ec-0acc26574db2",
		title: "Simple Ken",
		author: "Kenny Sebastian",
		episodesThisYear: 3,
		recentEpisodes: [
			{
				uuid: "270613de-1c94-4b1f-99f6-4e3d1455534d",
				title:
					"Get Together Feat. Kanan Gill, Kaneez Surka & Abish Mathew - Simple Ken Podcast | S02E24",
			},
			{
				uuid: "bef08fa9-55cb-4a1f-a408-ec7faa5df692",
				title: "Couple Questions Feat. Tracy - Simple Ken Podcast | S02EP10",
			},
			{
				uuid: "5c4acbcb-54f3-4582-a424-6b60ec1ed077",
				title:
					"Girl Dads (and Biswa) ‬Feat Biswa, Sapan, Anirban and Vaibhav - Simple Ken Podcast | S02EP19",
			},
		],
	},
	{
		uuid: "b55ab670-1c51-013f-8f7c-0affcf9e76dd",
		title: "Subtext by Zerodha",
		author: "Zerodha",
		episodesThisYear: 3,
		recentEpisodes: [
			{
				uuid: "129e2e1f-1793-4a58-87da-0eba4bb379f0",
				title: "Rajashree Murukute on India's Municipal Bond Market",
			},
			{
				uuid: "851cfabe-2ae5-4e43-ba72-76156545377d",
				title: "Mudit Narain on why India throws away free solar power",
			},
			{
				uuid: "1f6b3abc-9278-42d7-a430-0e8872eae993",
				title: "Zohra Khan on the Indian EV infra industry",
			},
		],
	},
	{
		uuid: "c05c9ea0-117e-013e-0d68-0269e71698d3",
		title: "The Standup with ThePrimeagen",
		author: "ThePrimeagen",
		episodesThisYear: 2,
		recentEpisodes: [
			{
				uuid: "e38ad9e9-40ff-43af-87a2-403b5c795a80",
				title: "Minimalist Coding Harness Pi",
			},
			{
				uuid: "fb5b9471-3ef7-42fe-81b1-0cdffaa2ee90",
				title: "Luke talks RAM Pricing, Tech Youtube and LTT Developer hiring process",
			},
		],
	},
	{
		uuid: "499e2b60-cfb2-013b-f465-0acc26574db2",
		title: "WTF is with Nikhil Kamath",
		author: "Nikhil Kamath",
		episodesThisYear: 2,
		recentEpisodes: [
			{
				uuid: "077f5e48-d8ef-4fd2-9707-5151520bc98c",
				title: "If UPI Is Free, Who Pays for It? | PhonePe, Razorpay & NPCI | WTF is Payments?",
			},
			{
				uuid: "f68ca730-9478-45fb-93a4-b07b1cca356f",
				title:
					"We Backed 17 of India's Brightest Young Founders with ₹20L Grants | WTFund Cohort 3",
			},
		],
	},
	{
		uuid: "d23e1190-61af-0136-4e65-69745d675bc7",
		title: "3 Things",
		author: "Express Audio",
		episodesThisYear: 1,
		recentEpisodes: [
			{
				uuid: "c5126ae2-3314-4aff-af0b-54a59b9d3252",
				title: "Indians in the Gulf, an outbreak in Punjab, and US attacks Iranian ship",
			},
		],
	},
	{
		uuid: "262069e0-e7df-0132-0ef7-059c869cc4eb",
		title: "Economist Podcasts",
		author: "The Economist",
		episodesThisYear: 1,
		recentEpisodes: [
			{
				uuid: "5fdd1f87-8d64-471c-98af-5109aa225fa5",
				title: "All right on the night: AfD’s victory",
			},
		],
	},
	{
		uuid: "59045350-573e-013d-e880-02cacb2c6223",
		title: "The Pragmatic Engineer",
		author: "Gergely Orosz",
		episodesThisYear: 1,
		recentEpisodes: [
			{
				uuid: "02a2cdb1-ae24-4cc7-80da-2a81be60217a",
				title: "Building OpenCode with Dax Raad",
			},
		],
	},
];

export const STARRED_EPISODES: StarredEpisode[] = [
	{
		uuid: "60cba212-cd88-4f62-808f-e9abb24b8154",
		title: "The Puzzle of the All-American BBQ Scrubber",
		podcastTitle: "Search Engine",
	},
	{
		uuid: "dc5486f7-05ab-4b4e-b71c-4e5db9ee3453",
		title: "What should we do about teens using AI to do their homework?",
		podcastTitle: "Search Engine",
	},
	{
		uuid: "27a1d677-ac34-4c51-84a6-58f9fc98eb84",
		title: "S-Tier MCP Servers for Developers",
		podcastTitle: "Syntax",
	},
	{
		uuid: "077f5e48-d8ef-4fd2-9707-5151520bc98c",
		title: "If UPI Is Free, Who Pays for It? | PhonePe, Razorpay & NPCI | WTF is Payments?",
		podcastTitle: "WTF is with Nikhil Kamath",
	},
];
