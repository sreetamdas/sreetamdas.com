/*
 * Museum entries: evidence-based past versions of this website.
 *
 * Every entry is verifiable in the public history at
 * https://github.com/sreetamdas/sreetamdas.com — the commit hash, date, and
 * message below match `git show -s --pretty="%H %ad %s"`. No invented facts,
 * no private history, no external embeds. Asset notes reference files that
 * still ship in `public/` and routes that still render.
 */

export type MuseumVersion = {
	date: string;
	title: string;
	summary: string;
	commit: string;
	commitUrl: string;
	route?: string;
	assetNote?: string;
};

const COMMIT_BASE = "https://github.com/sreetamdas/sreetamdas.com/commit";

export const MUSEUM_VERSIONS: Array<MuseumVersion> = [
	{
		date: "2020-05-05",
		title: "Initial commit from Create Next App",
		summary:
			"The public repository starts as a Next.js starter. The foundation for sreetamdas.com.",
		commit: "a96640f",
		commitUrl: `${COMMIT_BASE}/a96640f9d1afe39e6947591b6d4c7470c92a80bb`,
	},
	{
		date: "2021-05-02",
		title: "Add /karma, remove highlight.js",
		summary: "A dedicated page for the Karma VS Code theme with its own palette for code blocks.",
		commit: "90993aa",
		commitUrl: `${COMMIT_BASE}/90993aa754d2602e3e3b2d2d9f5e8b2a3a2a965f`,
		route: "/karma",
		assetNote:
			"public/karma/karma-card.jpg added 2021-05-03 and still ships as the Karma share image.",
	},
	{
		date: "2021-05-14",
		title: "Add /keebs page to list all purchased keebs using Notion",
		summary: "Mechanical keyboards catalogue backed by Notion, excluding switches.",
		commit: "d64ee66",
		commitUrl: `${COMMIT_BASE}/d64ee661e85bf89a72381a410ffe2e3c82baa48a`,
		route: "/keebs",
	},
	{
		date: "2022-09-09",
		title: "Improve layout for Karma screenshots",
		summary: "Karma screenshot refresh with per-language images that still render on /karma today.",
		commit: "c4a00f9",
		commitUrl: `${COMMIT_BASE}/c4a00f909ef69a04beeb9d1db82d843a54be9419`,
		route: "/karma",
		assetNote: "public/karma/default/react.webp and siblings ship the current screenshots.",
	},
	{
		date: "2023-08-02",
		title: "Add ImgurClient, cleanup NotionClient for /keebs",
		summary:
			"Imgur enriches Notion image URLs with real width/height; unenriched images render without dimensions.",
		commit: "9a64a3c",
		commitUrl: `${COMMIT_BASE}/9a64a3c1470fb0149bf51f0e1dac0c89fb493cf8`,
		route: "/keebs",
	},
	{
		date: "2025-09-13",
		title: "Wip: TanStack Start upgrade deps, add index route, etc",
		summary: "Early migration step toward the current TanStack Start setup.",
		commit: "006be64",
		commitUrl: `${COMMIT_BASE}/006be64116904311a82f75fc05b826eed08567bb`,
	},
	{
		date: "2026-02-19",
		title: "Enable TanStack static prerendering for site pages",
		summary: "Static prerendering for site pages, the architecture this build still uses.",
		commit: "c970c17",
		commitUrl: `${COMMIT_BASE}/c970c177849b99dfdbeae4be897a417737fa75d4`,
	},
	{
		date: "2026-11-26",
		title: "Add Karma code image exporter",
		summary: "Client-side code-to-PNG exporter using the Karma palette. Lives at /code-image.",
		commit: "cd70df3",
		commitUrl: `${COMMIT_BASE}/cd70df31256d6075989d6379d46638d33f6f86a4`,
		route: "/code-image",
	},
];
