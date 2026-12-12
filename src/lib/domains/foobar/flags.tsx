/**
 * Canonical achievement catalogue for /foobar. Slugged entries become routable
 * challenge pages. Entries the game completes itself (navigator, konami, 404,
 * dogs, offline, easter-egg, campfire, completed) have no slug, so a guessed URL cannot skip them.
 */
import { type IconBaseProps } from "react-icons";
import { BsEgg } from "react-icons/bs";
import {
	FaCode,
	FaCompass,
	FaCookieBite,
	FaDatabase,
	FaDog,
	FaFileAlt,
	FaFire,
	FaGamepad,
	FaGlobe,
	FaHeading,
	FaPrint,
	FaQrcode,
	FaRegFlag,
	FaRegEye,
	FaRobot,
	FaRss,
	FaSkull,
	FaTerminal,
} from "react-icons/fa";
import { GiTeapot } from "react-icons/gi";
import { IoIosRocket } from "react-icons/io";
import { MdDns } from "react-icons/md";
import { RiWifiOffLine } from "react-icons/ri";
import { VscDebug, VscTelescope } from "react-icons/vsc";

import { FOOBAR_ACHIEVEMENTS } from "./catalog";
import { FOOBAR_REWARD_ADDRESSES } from "./codes";

type FoobarFlags = typeof FOOBAR_FLAGS;

/**
 * All flags, _including_ the "completed" achievement
 */
export type FoobarFlag = FoobarFlags[keyof FoobarFlags]["name"];

/**
 * Navigable challenge pages, so _excluding_ programmatic achievements
 */
export type FoobarNavigableFlag = {
	[K in keyof FoobarFlags]: "slug" extends keyof FoobarFlags[K] ? K : never;
}[keyof FoobarFlags];

export type FoobarFlagPageSlug = FoobarFlags[FoobarNavigableFlag]["slug"];

export const FOOBAR_FLAGS = {
	unlocked: {
		...FOOBAR_ACHIEVEMENTS.unlocked,
		name: "unlocked",
		slug: "/",
		icon: (props: IconBaseProps) => <FaRegFlag {...props} />,
	},
	"source-code": {
		...FOOBAR_ACHIEVEMENTS["source-code"],
		name: "source-code",
		slug: FOOBAR_REWARD_ADDRESSES["source-code"],
		icon: (props: IconBaseProps) => <FaCode {...props} />,
	},
	headers: {
		...FOOBAR_ACHIEVEMENTS.headers,
		name: "headers",
		slug: FOOBAR_REWARD_ADDRESSES.headers,
		icon: (props: IconBaseProps) => <FaHeading {...props} />,
	},
	"dns-txt": {
		...FOOBAR_ACHIEVEMENTS["dns-txt"],
		name: "dns-txt",
		slug: FOOBAR_REWARD_ADDRESSES["dns-txt"],
		icon: (props: IconBaseProps) => <MdDns {...props} />,
	},
	"well-known": {
		...FOOBAR_ACHIEVEMENTS["well-known"],
		name: "well-known",
		slug: FOOBAR_REWARD_ADDRESSES["well-known"],
		icon: (props: IconBaseProps) => <FaGlobe {...props} />,
	},
	gone: {
		...FOOBAR_ACHIEVEMENTS.gone,
		name: "gone",
		slug: FOOBAR_REWARD_ADDRESSES.gone,
		icon: FaSkull,
	},
	history: {
		...FOOBAR_ACHIEVEMENTS.history,
		name: "history",
		slug: FOOBAR_REWARD_ADDRESSES.history,
		icon: VscTelescope,
	},
	humans: {
		...FOOBAR_ACHIEVEMENTS.humans,
		name: "humans",
		slug: FOOBAR_REWARD_ADDRESSES.humans,
		icon: FaFileAlt,
	},
	metadata: {
		...FOOBAR_ACHIEVEMENTS.metadata,
		name: "metadata",
		slug: FOOBAR_REWARD_ADDRESSES.metadata,
		icon: FaCode,
	},
	ink: {
		...FOOBAR_ACHIEVEMENTS.ink,
		name: "ink",
		slug: FOOBAR_REWARD_ADDRESSES.ink,
		icon: FaRegEye,
	},
	empires: { ...FOOBAR_ACHIEVEMENTS.empires, name: "empires", icon: FaGamepad },
	campfire: {
		...FOOBAR_ACHIEVEMENTS.campfire,
		name: "campfire",
		icon: (props: IconBaseProps) => <FaFire {...props} />,
	},
	"print-preview": {
		...FOOBAR_ACHIEVEMENTS["print-preview"],
		name: "print-preview",
		slug: FOOBAR_REWARD_ADDRESSES["print-preview"],
		icon: (props: IconBaseProps) => <FaPrint {...props} />,
	},
	"paper-trail": {
		...FOOBAR_ACHIEVEMENTS["paper-trail"],
		name: "paper-trail",
		slug: FOOBAR_REWARD_ADDRESSES["paper-trail"],
		icon: (props: IconBaseProps) => <FaFileAlt {...props} />,
	},
	"feed-reader": {
		...FOOBAR_ACHIEVEMENTS["feed-reader"],
		name: "feed-reader",
		slug: FOOBAR_REWARD_ADDRESSES["feed-reader"],
		icon: (props: IconBaseProps) => <FaRss {...props} />,
	},
	"og-qr": {
		...FOOBAR_ACHIEVEMENTS["og-qr"],
		name: "og-qr",
		slug: FOOBAR_REWARD_ADDRESSES["og-qr"],
		icon: (props: IconBaseProps) => <FaQrcode {...props} />,
	},
	"cookie-jar": {
		...FOOBAR_ACHIEVEMENTS["cookie-jar"],
		name: "cookie-jar",
		slug: FOOBAR_REWARD_ADDRESSES["cookie-jar"],
		icon: (props: IconBaseProps) => <FaCookieBite {...props} />,
	},
	"service-worker": {
		...FOOBAR_ACHIEVEMENTS["service-worker"],
		name: "service-worker",
		slug: FOOBAR_REWARD_ADDRESSES["service-worker"],
		icon: (props: IconBaseProps) => <FaRobot {...props} />,
	},
	curl: {
		...FOOBAR_ACHIEVEMENTS.curl,
		name: "curl",
		slug: FOOBAR_REWARD_ADDRESSES.curl,
		icon: (props: IconBaseProps) => <FaTerminal {...props} />,
	},
	devtools: {
		...FOOBAR_ACHIEVEMENTS.devtools,
		name: "devtools",
		slug: FOOBAR_REWARD_ADDRESSES.devtools,
		icon: (props: IconBaseProps) => <VscDebug {...props} />,
	},
	konami: {
		...FOOBAR_ACHIEVEMENTS.konami,
		name: "konami",
		icon: (props: IconBaseProps) => <FaGamepad {...props} />,
	},
	offline: {
		...FOOBAR_ACHIEVEMENTS.offline,
		name: "offline",
		icon: (props: IconBaseProps) => <RiWifiOffLine {...props} />,
	},
	"tab-visibility": {
		...FOOBAR_ACHIEVEMENTS["tab-visibility"],
		name: "tab-visibility",
		slug: FOOBAR_REWARD_ADDRESSES["tab-visibility"],
		icon: (props: IconBaseProps) => <FaRegEye {...props} />,
	},
	hack: {
		...FOOBAR_ACHIEVEMENTS.hack,
		name: "hack",
		slug: FOOBAR_REWARD_ADDRESSES.hack,
		icon: (props: IconBaseProps) => <FaSkull {...props} />,
	},
	error404: {
		...FOOBAR_ACHIEVEMENTS.error404,
		name: "error404",
		icon: (props: IconBaseProps) => <VscTelescope {...props} />,
	},
	dogs: {
		...FOOBAR_ACHIEVEMENTS.dogs,
		name: "dogs",
		icon: (props: IconBaseProps) => <FaDog {...props} />,
	},
	navigator: {
		...FOOBAR_ACHIEVEMENTS.navigator,
		name: "navigator",
		icon: (props: IconBaseProps) => <FaCompass {...props} />,
	},
	"easter-egg": {
		...FOOBAR_ACHIEVEMENTS["easter-egg"],
		name: "easter-egg",
		icon: (props: IconBaseProps) => <BsEgg {...props} />,
	},
	localforage: {
		...FOOBAR_ACHIEVEMENTS.localforage,
		name: "localforage",
		slug: FOOBAR_REWARD_ADDRESSES.localforage,
		icon: (props: IconBaseProps) => <FaDatabase {...props} />,
	},
	teapot: {
		...FOOBAR_ACHIEVEMENTS.teapot,
		name: "teapot",
		slug: FOOBAR_REWARD_ADDRESSES.teapot,
		icon: (props: IconBaseProps) => <GiTeapot {...props} />,
	},
	completed: {
		...FOOBAR_ACHIEVEMENTS.completed,
		name: "completed",
		icon: (props: IconBaseProps) => <IoIosRocket {...props} />,
	},
} as const;
