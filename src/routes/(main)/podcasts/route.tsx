import { createFileRoute } from "@tanstack/react-router";

import { SITE_TITLE_APPEND } from "@/config";
import { LinkTo } from "@/lib/components/Anchor";
import { Heading, UnorderedList } from "@/lib/components/Typography";
import { StatsCounter } from "@/lib/domains/PageInteraction/StatsCounter";
import { canonicalUrl, defaultOgImageUrl } from "@/lib/seo";
import { STATIC_SERVER_FUNCTION_STALE_TIME } from "@/lib/static-server-functions";

import { getByline } from "./-byline";
import { PODCASTS, STARRED_EPISODES } from "./-data";

/**
 * Static listening-year page: subscribed shows and starred episodes come
 * from the generated -data.ts snapshot (see that file for the rule), laid
 * out like /blog entries with the MDX heading and list styles used on /uses.
 */
export const Route = createFileRoute("/(main)/podcasts")({
	component: PodcastsPage,
	staleTime: STATIC_SERVER_FUNCTION_STALE_TIME,
	head: () => {
		const title = `Podcasts ${SITE_TITLE_APPEND}`;
		const description = "The podcasts and episodes I've been listening to this year.";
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
	const mostPlayed = PODCASTS.filter((podcast) => podcast.episodesThisYear >= 10);
	const alsoPlayed = PODCASTS.filter((podcast) => podcast.episodesThisYear < 10);

	return (
		<>
			<h1 className="pt-10 pb-20 font-serif text-6xl font-bold sm:text-8xl">/podcasts</h1>

			<p>
				What I've been listening to in <LinkTo href="https://pocketcasts.com">Pocket Casts</LinkTo>{" "}
				this year.
			</p>

			<Heading.h2 className="group pt-10 font-serif text-4xl leading-normal font-bold text-primary">
				Most played
			</Heading.h2>
			<div className="mt-3 grid gap-y-12">
				{mostPlayed.map((podcast) => (
					<article key={podcast.uuid}>
						<div className="flex gap-4">
							<img
								src={`https://static.pocketcasts.com/discover/images/webp/200/${podcast.uuid}.webp`}
								alt=""
								width={56}
								height={56}
								loading="lazy"
								className="h-14 w-14 shrink-0 rounded-global object-cover"
							/>
							<div>
								<LinkTo href={`https://pca.st/podcast/${podcast.uuid}`}>
									<h3 className="font-serif text-2xl font-bold">{podcast.title}</h3>
								</LinkTo>
								<div className="flex flex-wrap gap-x-6">
									<p className="text-sm">{podcast.author}</p>
									<p className="text-sm text-foreground/60">{podcast.episodesThisYear} episodes</p>
								</div>
							</div>
						</div>
						<UnorderedList>
							{podcast.recentEpisodes.map((episode) => (
								<li key={episode.uuid}>
									<LinkTo href={`https://pca.st/episode/${episode.uuid}`}>{episode.title}</LinkTo>
								</li>
							))}
						</UnorderedList>
					</article>
				))}
			</div>

			<Heading.h2 className="group pt-10 font-serif text-4xl leading-normal font-bold text-primary">
				Also played
			</Heading.h2>
			<UnorderedList>
				{alsoPlayed.map((podcast) => (
					<li key={podcast.uuid}>
						<LinkTo href={`https://pca.st/podcast/${podcast.uuid}`}>{podcast.title}</LinkTo>
						{getByline(podcast)}
					</li>
				))}
			</UnorderedList>

			<Heading.h2 className="group pt-10 font-serif text-4xl leading-normal font-bold text-primary">
				Starred episodes
			</Heading.h2>
			<UnorderedList>
				{STARRED_EPISODES.map((episode) => (
					<li key={episode.uuid}>
						<LinkTo href={`https://pca.st/episode/${episode.uuid}`}>{episode.title}</LinkTo> from{" "}
						{episode.podcastTitle}
					</li>
				))}
			</UnorderedList>

			<StatsCounter />
		</>
	);
}
