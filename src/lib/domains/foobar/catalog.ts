/**
 * Pure story and progression metadata for Foobar achievements. Persisted clue
 * IDs are resolved against this catalogue so stale or malformed values stay inert.
 */
export const FOOBAR_TIERS = {
	discovery: {
		label: "Warmup / Discovery",
		difficulty: 1,
		description: "The site has started leaving fingerprints.",
	},
	browser: {
		label: "Browser Goblin",
		difficulty: 2,
		description: "Look behind the browser's polite surface.",
	},
	archaeology: {
		label: "Site Archaeology",
		difficulty: 3,
		description: "Wrong turns and old corners still tell stories.",
	},
	protocol: {
		label: "Protocol / Web Weirdness",
		difficulty: 4,
		description: "The web speaks below the page.",
	},
	meta: {
		label: "Meta / Endgame",
		difficulty: 5,
		description: "Read the map as a whole.",
	},
} as const;

export type FoobarTier = keyof typeof FOOBAR_TIERS;

export const FOOBAR_TIER_ORDER: ReadonlyArray<FoobarTier> = [
	"discovery",
	"browser",
	"archaeology",
	"protocol",
	"meta",
];

export const FOOBAR_ACHIEVEMENTS = {
	unlocked: {
		title: "X Marks the Spot",
		tier: "discovery",
		completion: { id: "unlocked:completed", note: "You found the first door." },
		hints: [
			{ id: "unlocked:hint:1", text: "The map begins somewhere personal." },
			{
				id: "unlocked:hint:2",
				text: "The console points toward a page about the site's author.",
			},
			{
				id: "unlocked:hint:3",
				text: "Look carefully around /about for a hidden Roman numeral.",
			},
			{ id: "unlocked:hint:4", text: "Find and activate the hidden X on /about." },
		],
	},
	"source-code": {
		title: "Behind the Screens",
		tier: "discovery",
		completion: {
			id: "source-code:completed",
			note: "You found a note beneath the paint.",
		},
		hints: [
			{
				id: "source-code:hint:1",
				text: "Rendered pages hide how they were assembled.",
			},
			{
				id: "source-code:hint:2",
				text: "Ask the browser for the original document, not the Elements panel.",
			},
			{
				id: "source-code:hint:3",
				text: "Use View Page Source and search for foobar.",
			},
			{
				id: "source-code:hint:4",
				text: "View the page source and follow the path printed inside the ASCII comment.",
			},
		],
	},
	headers: {
		title: "Heads Up!",
		tier: "browser",
		device: "laptop",
		completion: {
			id: "headers:completed",
			note: "The server spoke before the page did.",
		},
		hints: [
			{
				id: "headers:hint:1",
				text: "The server may be saying more than the page does.",
			},
			{
				id: "headers:hint:2",
				text: "Inspect the response headers for a Foobar page.",
			},
			{ id: "headers:hint:3", text: "Look for the x-foobar response header." },
			{
				id: "headers:hint:4",
				text: "Inspect the `x-foobar` response header on a /foobar page and visit the path it names.",
			},
		],
	},
	localforage: {
		title: "Forage Locally",
		tier: "browser",
		device: "laptop",
		completion: {
			id: "localforage:completed",
			note: "The browser opened its small box of secrets.",
		},
		hints: [
			{
				id: "localforage:hint:1",
				text: "The browser remembers more than your progress.",
			},
			{
				id: "localforage:hint:2",
				text: "Inspect this site's local storage in developer tools.",
			},
			{ id: "localforage:hint:3", text: "Look for a key named foobar." },
			{
				id: "localforage:hint:4",
				text: "Read the value stored under the foobar localStorage key and open the path it holds.",
			},
		],
	},
	teapot: {
		title: "418 and Over It",
		tier: "protocol",
		completion: { id: "teapot:completed", note: "The server refused, but politely." },
		hints: [
			{ id: "teapot:hint:1", text: "Not every machine agrees to make coffee." },
			{
				id: "teapot:hint:2",
				text: "There is a small API route with an unusual HTTP status.",
			},
			{ id: "teapot:hint:3", text: "Ask /api/coffee to brew something." },
			{
				id: "teapot:hint:4",
				text: "Send a POST request to /api/coffee, then follow its Foobar clue.",
			},
		],
	},
	devtools: {
		title: "Inspect Gadget",
		tier: "browser",
		device: "laptop",
		completion: {
			id: "devtools:completed",
			note: "You looked behind the stage curtain.",
		},
		hints: [
			{
				id: "devtools:hint:1",
				text: "Some props only exist behind the rendered page.",
			},
			{
				id: "devtools:hint:2",
				text: "Inspect the Foobar dashboard with browser developer tools.",
			},
			{
				id: "devtools:hint:3",
				text: "Look for a hidden component or DOM clue near the dashboard.",
			},
			{
				id: "devtools:hint:4",
				text: "Inspect the /foobar dashboard for a hidden data-foobar attribute and visit its path.",
			},
		],
	},
	hack: {
		title: "Console Yourself",
		tier: "browser",
		device: "laptop",
		completion: { id: "hack:completed", note: "The console opened its trapdoor." },
		hints: [
			{
				id: "hack:hint:1",
				text: "A familiar word has been attached to the browser.",
			},
			{
				id: "hack:hint:2",
				text: "Open the console and inspect functions exposed on window.",
			},
			{ id: "hack:hint:3", text: "Call the function named hack." },
			{
				id: "hack:hint:4",
				text: "Run window.hack() in the console and open the path it logs.",
			},
		],
	},
	offline: {
		title: "Connection Lost, Clue Found",
		tier: "browser",
		completion: {
			id: "offline:completed",
			note: "The site remembered you after the network left.",
		},
		hints: [
			{ id: "offline:hint:1", text: "What remains when the wire goes quiet?" },
			{
				id: "offline:hint:2",
				text: "Developer tools can simulate losing the network.",
			},
			{
				id: "offline:hint:3",
				text: "Stay on a Foobar page and switch the browser network to Offline.",
			},
			{
				id: "offline:hint:4",
				text: "Trigger the browser's offline event while viewing /foobar.",
			},
		],
	},
	"tab-visibility": {
		title: "Now You See Me",
		tier: "browser",
		completion: {
			id: "tab-visibility:completed",
			note: "I only said it when you weren't looking.",
		},
		hints: [
			{ id: "tab-visibility:hint:1", text: "The tab notices when you look away." },
			{
				id: "tab-visibility:hint:2",
				text: "Switch to another tab or window while Foobar is open.",
			},
			{
				id: "tab-visibility:hint:3",
				text: "Check this tab's title while you are not looking at it.",
			},
			{
				id: "tab-visibility:hint:4",
				text: "Switch away from the Foobar tab and open the path shown in its title.",
			},
		],
	},
	navigator: {
		title: "Site Seeing",
		tier: "discovery",
		completion: {
			id: "navigator:completed",
			note: "You drew enough of the map to be recognized.",
		},
		hints: [
			{ id: "navigator:hint:1", text: "Explorers earn their name by moving." },
			{
				id: "navigator:hint:2",
				text: "The site remembers distinct pages in this browser.",
			},
			{
				id: "navigator:hint:3",
				text: "Visit several different pages across the site.",
			},
			{ id: "navigator:hint:4", text: "Visit at least five unique paths." },
		],
	},
	"easter-egg": {
		title: "Hard-Boiled Link",
		tier: "discovery",
		completion: {
			id: "easter-egg:completed",
			note: "A decoration turned out to be a switch.",
		},
		hints: [
			{
				id: "easter-egg:hint:1",
				text: "One ordinary social detail is less ordinary than it looks.",
			},
			{
				id: "easter-egg:hint:2",
				text: "Explore the social links on the About page.",
			},
			{
				id: "easter-egg:hint:3",
				text: "Read the social links' destinations, not just their icons.",
			},
			{
				id: "easter-egg:hint:4",
				text: "Click the Reddit link on /about and see where it actually goes.",
			},
		],
	},
	konami: {
		title: "Up, Up and Away",
		tier: "browser",
		device: "laptop",
		completion: { id: "konami:completed", note: "An old cheat code still worked here." },
		hints: [
			{ id: "konami:hint:1", text: "Old games taught players a famous sequence." },
			{
				id: "konami:hint:2",
				text: "Use the keyboard sequence commonly called the Konami code.",
			},
			{
				id: "konami:hint:3",
				text: "Begin with up, up, down, down, left, right, left, right.",
			},
			{
				id: "konami:hint:4",
				text: "Enter ↑ ↑ ↓ ↓ ← → ← → B A while the site is focused.",
			},
		],
	},
	error404: {
		title: "The Scenic Route",
		tier: "discovery",
		completion: { id: "error404:completed", note: "A wrong turn was still a turn." },
		hints: [
			{
				id: "error404:hint:1",
				text: "Maps become interesting at their missing edges.",
			},
			{
				id: "error404:hint:2",
				text: "Ask the site for a page that does not exist.",
			},
			{ id: "error404:hint:3", text: "Reach the site's custom 404 screen." },
			{
				id: "error404:hint:4",
				text: "Visit any nonexistent path and inspect the 404 page.",
			},
		],
	},
	dogs: {
		title: "Who Let the Dogs Out?",
		tier: "discovery",
		completion: {
			id: "dogs:completed",
			note: "The guard dogs were friendlier than they looked.",
		},
		hints: [
			{
				id: "dogs:hint:1",
				text: "The wrong-turn page offers a surprisingly friendly detour.",
			},
			{ id: "dogs:hint:2", text: "Read every link on the custom 404 page." },
			{
				id: "dogs:hint:3",
				text: "One link leaves the site to visit award-winning dogs.",
			},
			{
				id: "dogs:hint:4",
				text: "Click the Dog Photographer of the Year link on a 404 page.",
			},
		],
	},
	"dns-txt": {
		title: "TXT Me Maybe",
		tier: "protocol",
		completion: {
			id: "dns-txt:completed",
			note: "You read the old phonebook beneath the site.",
		},
		hints: [
			{ id: "dns-txt:hint:1", text: "The clue lives below HTTP." },
			{
				id: "dns-txt:hint:2",
				text: "Ask DNS for text attached to the site's domain.",
			},
			{ id: "dns-txt:hint:3", text: "Query TXT records for sreetamdas.com." },
			{
				id: "dns-txt:hint:4",
				text: "Run dig TXT sreetamdas.com and follow the Foobar value.",
			},
		],
	},
	"well-known": {
		title: "A Well-Known Nobody",
		tier: "protocol",
		completion: {
			id: "well-known:completed",
			note: "You found the notice everyone forgot to read.",
		},
		hints: [
			{
				id: "well-known:hint:1",
				text: "The web has a standard place for standard things.",
			},
			{
				id: "well-known:hint:2",
				text: "Some site metadata lives under a path called .well-known.",
			},
			{
				id: "well-known:hint:3",
				text: "Visit /.well-known/foobar directly.",
			},
			{
				id: "well-known:hint:4",
				text: "Read the notice at /.well-known/foobar and open the path it names.",
			},
		],
	},
	gone: {
		title: "Buried Playground",
		tier: "archaeology",
		optional: true,
		completion: {
			id: "gone:completed",
			note: "The playground closed, but someone left a forwarding address.",
		},
		hints: [
			{ id: "gone:hint:1", text: "Some missing pages know exactly where they went." },
			{ id: "gone:hint:2", text: "This site once had a Sandpack playground." },
			{ id: "gone:hint:3", text: "The old page shares its name with a box of sand." },
			{ id: "gone:hint:4", text: "Read the 410 response at /sandbox." },
		],
	},
	history: {
		title: "Time Traveller",
		tier: "archaeology",
		optional: true,
		completion: {
			id: "history:completed",
			note: "You followed an address from an earlier edition of the hunt.",
		},
		hints: [
			{ id: "history:hint:1", text: "The source link in the footer is a time machine." },
			{ id: "history:hint:2", text: "Look at the history of the instructions for crawlers." },
			{
				id: "history:hint:3",
				text: "The first Foobar clue in public/robots.txt pointed somewhere else.",
			},
			{
				id: "history:hint:4",
				text: "Open public/robots.txt at commit 30328a2f on GitHub and visit the commented address here.",
			},
		],
	},
	humans: {
		title: "Roll Credits",
		tier: "archaeology",
		optional: true,
		completion: { id: "humans:completed", note: "You stayed after the credits." },
		hints: [
			{ id: "humans:hint:1", text: "Who built this place?" },
			{ id: "humans:hint:2", text: "Robots have a file. People do too." },
			{ id: "humans:hint:3", text: "Trade the robots in robots.txt for humans." },
			{ id: "humans:hint:4", text: "Read the last line of /humans.txt." },
		],
	},
	metadata: {
		title: "Inside the Square",
		tier: "archaeology",
		optional: true,
		completion: { id: "metadata:completed", note: "A whole address inside a tiny purple square." },
		hints: [
			{ id: "metadata:hint:1", text: "A picture can hold more than pixels." },
			{ id: "metadata:hint:2", text: "The site logo has a standalone vector file." },
			{ id: "metadata:hint:3", text: "Read /logo.svg as text." },
			{ id: "metadata:hint:4", text: "Follow the path in the SVG metadata element." },
		],
	},
	empires: {
		title: "Wololo",
		tier: "browser",
		optional: true,
		completion: { id: "empires:completed", note: "Your villagers are delighted." },
		hints: [
			{ id: "empires:hint:1", text: "Remember the Age of Empires II chat box?" },
			{ id: "empires:hint:2", text: "The cheats for resources still work here." },
			{ id: "empires:hint:3", text: "Type a cheat on the hunt page, outside any input." },
			{ id: "empires:hint:4", text: "Type robin hood on /foobar to summon gold." },
		],
	},
	ink: {
		title: "Invisible Ink",
		tier: "browser",
		optional: true,
		completion: { id: "ink:completed", note: "You found a line hiding in plain sight." },
		hints: [
			{ id: "ink:hint:1", text: "Blank space can be deceptive." },
			{ id: "ink:hint:2", text: "Look just above the footer credits on the hunt page." },
			{ id: "ink:hint:3", text: "What happens when you highlight the gap?" },
			{
				id: "ink:hint:4",
				text: "Select all on /foobar and read the address above the repository stars.",
			},
		],
	},
	campfire: {
		title: "Stranger by the Fire",
		tier: "browser",
		optional: true,
		completion: {
			id: "campfire:completed",
			note: "Another hunter stepped into the firelight.",
		},
		hints: [
			{ id: "campfire:hint:1", text: "Some discoveries need company." },
			{
				id: "campfire:hint:2",
				text: "The site can notice when more than one hunter is awake.",
			},
			{
				id: "campfire:hint:3",
				text: "Keep Foobar unlocked while another hunter who has unlocked it too is on the site.",
			},
			{
				id: "campfire:hint:4",
				text: "Two distinct Foobar-unlocked browsers must be online together.",
			},
		],
	},
	"print-preview": {
		title: "Read the Fine Print",
		tier: "browser",
		completion: { id: "print-preview:completed", note: "The paper version kept a secret." },
		hints: [
			{ id: "print-preview:hint:1", text: "Some ink only appears before printing." },
			{ id: "print-preview:hint:2", text: "Ask the browser for a print preview of Foobar." },
			{ id: "print-preview:hint:3", text: "Look for a note that is hidden on screen." },
			{
				id: "print-preview:hint:4",
				text: "Open print preview on /foobar and read the path in the print-only note.",
			},
		],
	},
	"paper-trail": {
		title: "Paper Trail",
		tier: "archaeology",
		completion: { id: "paper-trail:completed", note: "The crawlers left a paper trail." },
		hints: [
			{ id: "paper-trail:hint:1", text: "Machines are given house rules too." },
			{
				id: "paper-trail:hint:2",
				text: "Inspect the site's crawler and security text files.",
			},
			{ id: "paper-trail:hint:3", text: "Read /robots.txt or /.well-known/security.txt." },
			{
				id: "paper-trail:hint:4",
				text: "Follow the Foobar path written in /robots.txt or /.well-known/security.txt.",
			},
		],
	},
	"feed-reader": {
		title: "RSSVP",
		tier: "archaeology",
		completion: { id: "feed-reader:completed", note: "You read between the feed lines." },
		hints: [
			{ id: "feed-reader:hint:1", text: "The blog speaks to machines as well as people." },
			{ id: "feed-reader:hint:2", text: "Find the site's RSS feed and inspect its XML." },
			{ id: "feed-reader:hint:3", text: "Search /rss/feed.xml for a Foobar comment." },
			{
				id: "feed-reader:hint:4",
				text: "Open the RSS feed's XML and follow the path in its Foobar comment.",
			},
		],
	},
	"og-qr": {
		title: "Card Trick",
		tier: "archaeology",
		completion: { id: "og-qr:completed", note: "The social card answered a scanner." },
		hints: [
			{ id: "og-qr:hint:1", text: "Shared pages carry a picture most visitors never open." },
			{ id: "og-qr:hint:2", text: "Inspect the social card shared for the /foobar page." },
			{ id: "og-qr:hint:3", text: "Look closely for a small square code on that card." },
			{
				id: "og-qr:hint:4",
				text: "Scan the QR code on the /foobar social card and open the path it decodes to.",
			},
		],
	},
	"cookie-jar": {
		title: "Open Sesame",
		tier: "protocol",
		device: "laptop",
		completion: { id: "cookie-jar:completed", note: "You changed the label on the jar." },
		hints: [
			{ id: "cookie-jar:hint:1", text: "A sealed jar arrives with the response." },
			{ id: "cookie-jar:hint:2", text: "Visit /api/foobar/cookie and inspect its cookie." },
			{ id: "cookie-jar:hint:3", text: "Edit foobar-cookie in browser storage." },
			{
				id: "cookie-jar:hint:4",
				text: "Change foobar-cookie to open-sesame, then reload /api/foobar/cookie.",
			},
		],
	},
	"service-worker": {
		title: "Employee of the Month",
		tier: "protocol",
		device: "laptop",
		completion: { id: "service-worker:completed", note: "A worker replied without the network." },
		hints: [
			{ id: "service-worker:hint:1", text: "An invisible worker watches one unusual request." },
			{
				id: "service-worker:hint:2",
				text: "Inspect registered workers in browser Application tools.",
			},
			{ id: "service-worker:hint:3", text: "Read /foobar-sw.js or fetch its private clue path." },
			{
				id: "service-worker:hint:4",
				text: "After the worker controls the page, fetch /foobar/service-worker-clue.",
			},
		],
	},
	curl: {
		title: "Curl Up and Dial",
		tier: "protocol",
		device: "laptop",
		completion: { id: "curl:completed", note: "The short road answered in plain text." },
		hints: [
			{ id: "curl:hint:1", text: "Not every visitor brings a browser." },
			{ id: "curl:hint:2", text: "The site's short links answer a terminal differently." },
			{ id: "curl:hint:3", text: "Ask srtm.fyi for its front door with curl." },
			{
				id: "curl:hint:4",
				text: "Run curl https://srtm.fyi and open the path printed on the card.",
			},
		],
	},
	completed: {
		title: "Foo Bar None",
		tier: "meta",
		completion: {
			id: "completed:completed",
			note: "You reached the summit. The whole map is yours.",
		},
		hints: [
			{
				id: "completed:hint:1",
				text: "There is no trick to the last one.",
			},
			{
				id: "completed:hint:2",
				text: "It is not hidden anywhere on the site.",
			},
			{
				id: "completed:hint:3",
				text: "It is awarded the moment every required discovery is found.",
			},
			{
				id: "completed:hint:4",
				text: "Find every discovery that is not marked bonus and the summit lights itself.",
			},
		],
	},
} as const;

export type FoobarAchievement = keyof typeof FOOBAR_ACHIEVEMENTS;

export const FOOBAR_TEASERS = {
	unlocked: "The map begins somewhere personal.",
	"source-code": "The paint is not the page.",
	headers: "The server speaks before the document.",
	localforage: "The browser keeps a small box of secrets.",
	teapot: "Some machines refuse to make coffee.",
	devtools: "A prop is waiting behind the stage curtain.",
	hack: "A familiar word is attached to the browser.",
	offline: "See what remains when the wire goes quiet.",
	"tab-visibility": "The tab notices when you look away.",
	navigator: "Explorers earn their name by moving.",
	"easter-egg": "One social detail is not what it claims.",
	konami: "Old games taught players a famous rhythm.",
	error404: "Missing edges still belong to the map.",
	dogs: "The wrong-turn page offers a friendly detour.",
	"dns-txt": "A clue lives below HTTP.",
	"well-known": "The web has a standard place for standard things.",
	gone: "A retired page has one last thing to say.",
	history: "The crawlers remember an older site.",
	humans: "A file for the rest of us.",
	metadata: "Read between the pixels.",
	empires: "An old strategy game left a shortcut.",
	ink: "Highlight what you cannot see.",
	campfire: "A small fire burns brighter with company.",
	"print-preview": "Not every note is meant for a screen.",
	"paper-trail": "Even crawlers are handed house rules.",
	"feed-reader": "The blog has a voice for machines.",
	"og-qr": "A social card contains more than a picture.",
	"cookie-jar": "A sealed jar arrives with the response.",
	"service-worker": "An invisible worker knows one private path.",
	curl: "Not every visitor brings a browser.",
	completed: "The summit lights itself when nothing else is left.",
} satisfies Record<FoobarAchievement, string>;

type FoobarAchievementMetadata = (typeof FOOBAR_ACHIEVEMENTS)[FoobarAchievement];

export type FoobarClueId =
	| FoobarAchievementMetadata["completion"]["id"]
	| FoobarAchievementMetadata["hints"][number]["id"];

export type FoobarClue = {
	id: FoobarClueId;
	achievement: FoobarAchievement;
	kind: "completion" | "hint";
	text: string;
};

export function isFoobarAchievement(value: unknown): value is FoobarAchievement {
	return typeof value === "string" && Object.hasOwn(FOOBAR_ACHIEVEMENTS, value);
}

/** Tier order, then catalogue order: the numbering players see ("No.07"). */
export const FOOBAR_ACHIEVEMENT_ORDER: ReadonlyArray<FoobarAchievement> = FOOBAR_TIER_ORDER.flatMap(
	(tier) =>
		Object.keys(FOOBAR_ACHIEVEMENTS)
			.filter(isFoobarAchievement)
			.filter((achievement) => FOOBAR_ACHIEVEMENTS[achievement].tier === tier),
);

export const FOOBAR_REQUIRED_ACHIEVEMENTS: ReadonlyArray<FoobarAchievement> = Object.keys(
	FOOBAR_ACHIEVEMENTS,
)
	.filter(isFoobarAchievement)
	.filter((achievement) => {
		const metadata = FOOBAR_ACHIEVEMENTS[achievement];
		return !("optional" in metadata && metadata.optional);
	});

/** Every non-bonus discovery except the summit itself. Find them all to finish. */
export const FOOBAR_COMPLETION_PREREQUISITES: ReadonlyArray<FoobarAchievement> =
	FOOBAR_REQUIRED_ACHIEVEMENTS.filter(
		(achievement) => FOOBAR_ACHIEVEMENTS[achievement].tier !== "meta",
	);

export function hasFoundFoobarPrerequisites(completed: ReadonlyArray<FoobarAchievement>) {
	return FOOBAR_COMPLETION_PREREQUISITES.every((achievement) => completed.includes(achievement));
}

export function hasCompletedFoobar(completed: ReadonlyArray<FoobarAchievement>) {
	return FOOBAR_REQUIRED_ACHIEVEMENTS.every((achievement) => completed.includes(achievement));
}

const FOOBAR_CLUES_BY_ID: ReadonlyMap<string, FoobarClue> = new Map(
	Object.keys(FOOBAR_ACHIEVEMENTS)
		.filter(isFoobarAchievement)
		.flatMap((key) => {
			const achievement = FOOBAR_ACHIEVEMENTS[key];
			const clues: Array<FoobarClue> = [
				{
					id: achievement.completion.id,
					achievement: key,
					kind: "completion",
					text: achievement.completion.note,
				},
				...achievement.hints.map((hint): FoobarClue => ({
					id: hint.id,
					achievement: key,
					kind: "hint",
					text: hint.text,
				})),
			];
			return clues.map((clue): [string, FoobarClue] => [clue.id, clue]);
		}),
);

export function getFoobarClue(value: unknown): FoobarClue | undefined {
	if (typeof value !== "string") {
		return undefined;
	}

	return FOOBAR_CLUES_BY_ID.get(value);
}

export function isFoobarClueId(value: unknown): value is FoobarClueId {
	return getFoobarClue(value) !== undefined;
}

export type FoobarStar = "gold" | "silver";

/**
 * Gold for a discovery found without opening any of its hints, silver once a
 * hint was opened. Hints can only be revealed before completion, so the order
 * of the clues does not matter.
 */
export function getFoobarStar(
	achievement: FoobarAchievement,
	progress: {
		completed: ReadonlyArray<FoobarAchievement>;
		clues_seen: ReadonlyArray<{ id: string; seen_at: number | null }>;
	},
): FoobarStar | null {
	if (!progress.completed.includes(achievement)) return null;

	const hintIds: ReadonlyArray<string> = FOOBAR_ACHIEVEMENTS[achievement].hints.map(
		(hint) => hint.id,
	);
	return progress.clues_seen.some((clue) => hintIds.includes(clue.id)) ? "silver" : "gold";
}

export type FoobarStars = Partial<Record<FoobarAchievement, FoobarStar>>;

export function getFoobarStars(progress: Parameters<typeof getFoobarStar>[1]): FoobarStars {
	const stars: FoobarStars = {};
	for (const achievement of FOOBAR_ACHIEVEMENT_ORDER) {
		const star = getFoobarStar(achievement, progress);
		if (star) stars[achievement] = star;
	}
	return stars;
}
