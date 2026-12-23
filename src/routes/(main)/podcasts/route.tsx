import { createFileRoute } from "@tanstack/react-router";

import { SITE_TITLE_APPEND } from "@/config";
import { StatsCounter } from "@/lib/domains/PageInteraction/StatsCounter";
import { canonicalUrl, defaultOgImageUrl } from "@/lib/seo";
import { STATIC_SERVER_FUNCTION_STALE_TIME } from "@/lib/static-server-functions";

import {
	LIFETIME_LISTENED_SECONDS,
	LISTENING_SINCE,
	PODCAST_LISTENING_SNAPSHOT_DATE,
	TIME_SAVED_SECONDS,
} from "./-data";
import { audioThroughSeconds, formatDaysHoursLong, formatMonthYearLong } from "./-insights";
import { LedgerSection } from "./-ledger";
import { MethodsSection, MonthlySection, TimeSavedSection, TopShowsSection } from "./-sections";

/**
 * Data-driven podcasts page: no prose blurbs, placement comes from the
 * listening snapshot in -data.ts (see that file for the tier rule) and
 * every figure is derived in -insights.ts.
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

function PodcastsPage() {
	return (
		<>
			<h1 className="pt-10 font-serif text-6xl leading-none font-bold sm:text-8xl">/podcasts</h1>

			<p className="mt-14 font-serif text-4xl leading-tight font-bold text-balance sm:mt-20 sm:text-5xl">
				{formatDaysHoursLong(LIFETIME_LISTENED_SECONDS)} of podcasts since{" "}
				{formatMonthYearLong(LISTENING_SINCE)}.
			</p>
			<p className="mt-5 text-lg text-pretty text-foreground/75">
				About{" "}
				{formatDaysHoursLong(audioThroughSeconds(LIFETIME_LISTENED_SECONDS, TIME_SAVED_SECONDS))} of
				audio got through in that time.
			</p>

			<TimeSavedSection />
			<TopShowsSection />
			<MonthlySection />
			<LedgerSection />
			<MethodsSection snapshotDate={PODCAST_LISTENING_SNAPSHOT_DATE} />

			<StatsCounter />
		</>
	);
}
