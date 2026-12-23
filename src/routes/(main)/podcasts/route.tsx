import { createFileRoute } from "@tanstack/react-router";

import { SITE_TITLE_APPEND } from "@/config";
import { StatsCounter } from "@/lib/domains/PageInteraction/StatsCounter";
import { canonicalUrl, defaultOgImageUrl } from "@/lib/seo";
import { STATIC_SERVER_FUNCTION_STALE_TIME } from "@/lib/static-server-functions";

import {
	LIFETIME_LISTENED_SECONDS,
	MONTHLY_LISTENING_HOURS,
	PODCAST_LISTENING_SNAPSHOT_DATE,
	PODCASTS,
	type PodcastListeningRecord,
	type PodcastTier,
} from "./-data";

/**
 * Data-driven podcasts page: no prose blurbs, placement comes from the
 * listening snapshot in -data.ts (see that file for the tier rule).
 */
export const Route = createFileRoute("/(main)/podcasts")({
	component: PodcastsPage,
	staleTime: STATIC_SERVER_FUNCTION_STALE_TIME,
	head: () => {
		const title = `Podcasts ${SITE_TITLE_APPEND}`;
		const description =
			"The podcasts I actually listen to in Pocket Casts since 2018, ranked by listening history.";
		const canonical = canonicalUrl("/podcasts");
		const ogImage = defaultOgImageUrl();

		return {
			links: [{ rel: "canonical", href: canonical }],
			meta: [
				{ title },
				{ name: "description", content: description },
				{ property: "og:title", content: title },
				{ property: "og:description", content: description },
				{ property: "og:type", content: "website" },
				{ property: "og:url", content: canonical },
				{ property: "og:image", content: ogImage },
				{ name: "twitter:title", content: title },
				{ name: "twitter:description", content: description },
				{ name: "twitter:image", content: ogImage },
			],
		};
	},
});

const MONTH_NAMES = [
	"Jan",
	"Feb",
	"Mar",
	"Apr",
	"May",
	"Jun",
	"Jul",
	"Aug",
	"Sep",
	"Oct",
	"Nov",
	"Dec",
] as const;

function formatMonthYear(isoDate: string): string {
	const year = isoDate.slice(0, 4);
	const month = MONTH_NAMES[Number(isoDate.slice(5, 7)) - 1] ?? "";
	return `${month} ${year}`;
}

function formatLifetime(seconds: number): string {
	const days = Math.floor(seconds / 86_400);
	const hours = Math.floor((seconds % 86_400) / 3_600);
	return `${days}d ${hours}h`;
}

function artworkUrl(uuid: string): string {
	return `https://static.pocketcasts.com/discover/images/webp/200/${uuid}.webp`;
}

function pocketCastsUrl(uuid: string): string {
	return `https://pca.st/podcast/${uuid}`;
}

function metaLine(record: PodcastListeningRecord): string {
	const parts: string[] = [];
	if (record.progressEpisodes === 0) {
		parts.push("not played yet");
	} else {
		parts.push(
			`${record.progressEpisodes} episode${record.progressEpisodes === 1 ? "" : "s"} played`,
		);
		if (record.progressHours >= 1) {
			parts.push(`${Math.round(record.progressHours)}h listened`);
		}
	}
	if (record.starredEpisodes > 0) {
		parts.push(
			`★ ${record.starredEpisodes} starred episode${record.starredEpisodes === 1 ? "" : "s"}`,
		);
	}
	if (record.subscribedSince) {
		parts.push(`subscribed since ${formatMonthYear(record.subscribedSince)}`);
	}
	return parts.join(" · ");
}

const TIERS: { id: PodcastTier; heading: string; caption: string }[] = [
	{
		id: "core",
		heading: "In rotation",
		caption: "Subscribed, and heavily played.",
	},
	{
		id: "listened",
		heading: "Also subscribed",
		caption: "Subscribed, with episodes played.",
	},
	{
		id: "dormant",
		heading: "New & dormant",
		caption: "Subscribed, barely played yet.",
	},
	{
		id: "allTime",
		heading: "All-time favourites",
		caption: "Unsubscribed now — the shows that built the habit.",
	},
];

function PodcastCard({ record }: { record: PodcastListeningRecord }) {
	return (
		<li className="border-border bg-card flex gap-4 rounded-xl border p-4">
			<img
				src={artworkUrl(record.uuid)}
				alt=""
				width={80}
				height={80}
				loading="lazy"
				decoding="async"
				className="h-20 w-20 shrink-0 rounded-lg object-cover"
			/>
			<div className="min-w-0">
				<a
					href={pocketCastsUrl(record.uuid)}
					target="_blank"
					rel="noopener noreferrer"
					className="font-serif text-lg leading-snug font-bold text-balance hover:underline"
				>
					{record.title}
				</a>
				{record.author ? (
					<p className="text-muted-foreground mt-0.5 truncate text-sm">{record.author}</p>
				) : null}
				<p className="text-muted-foreground mt-1 text-sm">{metaLine(record)}</p>
			</div>
		</li>
	);
}

function MonthlyListeningChart() {
	const maxHours = Math.max(...MONTHLY_LISTENING_HOURS.map((entry) => entry.hours));
	return (
		<figure
			className="mt-6"
			aria-label={`Bar chart of hours listened per month from ${MONTHLY_LISTENING_HOURS[0]?.month} to ${MONTHLY_LISTENING_HOURS.at(-1)?.month}, typically 10 to 34 hours per month`}
		>
			<div className="flex h-28 items-end gap-1" aria-hidden="true">
				{MONTHLY_LISTENING_HOURS.map((entry) => (
					<div
						key={entry.month}
						title={`${entry.month}: ${entry.hours}h`}
						className="min-w-0 flex-1 rounded-t-sm bg-primary/80"
						style={{
							height: `${Math.max((entry.hours / maxHours) * 100, entry.hours > 0 ? 4 : 0)}%`,
						}}
					/>
				))}
			</div>
			<figcaption className="text-muted-foreground mt-2 text-sm">
				Hours listened per month, Jan 2025 – Dec 2026 (Dec 2026 partial). Pocket Casts stats, since
				Oct 2018 in total: {formatLifetime(LIFETIME_LISTENED_SECONDS)} at ~2× speed.
			</figcaption>
		</figure>
	);
}

function PodcastsPage() {
	return (
		<>
			<h1 className="pt-10 pb-20 font-serif text-8xl font-bold">/podcasts</h1>

			<p className="max-w-[62ch] text-lg text-pretty text-foreground/80">
				Every podcast I&apos;ve actually listened to in Pocket Casts, ordered by listening history —
				listening since 2018, {formatLifetime(LIFETIME_LISTENED_SECONDS)} in total.
			</p>

			<MonthlyListeningChart />

			{TIERS.map((tier) => {
				const records = PODCASTS.filter((record) => record.tier === tier.id);
				if (records.length === 0) return null;
				return (
					<section key={tier.id} className="mt-14">
						<h2 className="font-serif text-4xl font-bold">{tier.heading}</h2>
						<p className="text-muted-foreground mt-1">{tier.caption}</p>
						<ul className="mt-6 grid gap-4 sm:grid-cols-2">
							{records.map((record) => (
								<PodcastCard key={record.uuid} record={record} />
							))}
						</ul>
					</section>
				);
			})}

			<p className="text-muted-foreground mt-16 text-sm">
				Snapshot of my Pocket Casts library, {formatMonthYear(PODCAST_LISTENING_SNAPSHOT_DATE)}{" "}
				{PODCAST_LISTENING_SNAPSHOT_DATE.slice(8, 10)}. “Played” counts episodes with playback
				progress recorded in Pocket Casts; hours sum that progress. Artwork via Pocket Casts.
			</p>

			<StatsCounter />
		</>
	);
}
