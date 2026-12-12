/*
 * Workshop catalogue: real, currently live projects. Text-first by design —
 * a single list, no card grids. Every href is an existing route in this repo.
 */

export type WorkshopProject = {
	name: string;
	href: "/code-image" | "/karma" | "/keebs" | "/museum";
	blurb: string;
};

export const WORKSHOP_PROJECTS: Array<WorkshopProject> = [
	{
		name: "Code image",
		href: "/code-image",
		blurb:
			"Turn a snippet into a clean, shareable Karma-themed PNG. Everything stays in the browser.",
	},
	{
		name: "Karma",
		href: "/karma",
		blurb: "A colorful VS Code theme with dark and light palettes and per-language screenshots.",
	},
	{
		name: "Keebs",
		href: "/keebs",
		blurb:
			"Mechanical keyboards I own, with tags and photos. Data comes from Notion, dimensions from Imgur when available.",
	},
	{
		name: "Museum",
		href: "/museum",
		blurb:
			"Past versions of this website, dated and linked to the public commit that introduced them.",
	},
];
