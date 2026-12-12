import { createFileRoute } from "@tanstack/react-router";

import { SITE_TITLE_APPEND } from "@/config";
import { StatsCounter } from "@/lib/domains/PageInteraction/StatsCounter";
import { canonicalUrl, defaultOgImageUrl } from "@/lib/seo";
import { STATIC_SERVER_FUNCTION_STALE_TIME } from "@/lib/static-server-functions";

import { getNewsletterEmailsPreviewsRenderable } from "./-index.server";

export const Route = createFileRoute("/(main)/newsletter/")({
	component: NewsletterEmailsPage,
	staleTime: STATIC_SERVER_FUNCTION_STALE_TIME,
	loader: async () => {
		return getNewsletterEmailsPreviewsRenderable();
	},
	head: () => ({
		links: [{ rel: "canonical", href: canonicalUrl("/newsletter") }],
		meta: [
			{
				title: `Newsletter ${SITE_TITLE_APPEND}`,
			},
			{
				name: "description",
				content:
					"Curated links keeping up with the JavaScript, React and webdev world. And mechanical keyboards!",
			},
			{ property: "og:title", content: `Newsletter ${SITE_TITLE_APPEND}` },
			{
				property: "og:description",
				content:
					"Curated links keeping up with the JavaScript, React and webdev world. And mechanical keyboards!",
			},
			{ property: "og:type", content: "website" },
			{ property: "og:url", content: canonicalUrl("/newsletter") },
			{ property: "og:image", content: defaultOgImageUrl() },
			{ name: "twitter:title", content: `Newsletter ${SITE_TITLE_APPEND}` },
			{
				name: "twitter:description",
				content:
					"Curated links keeping up with the JavaScript, React and webdev world. And mechanical keyboards!",
			},
			{ name: "twitter:image", content: defaultOgImageUrl() },
		],
	}),
});

function NewsletterEmailsPage() {
	const { Renderable } = Route.useLoaderData();

	return (
		<>
			<h1 className="pt-10 pb-4 font-serif text-[clamp(2rem,14vw,6rem)] font-bold">/newsletter</h1>
			<p className="max-w-[62ch] text-foreground/80">
				Curated links keeping up with the JavaScript, React and webdev world. And mechanical
				keyboards!
			</p>
			<p className="pt-4 pb-12 text-foreground/80">
				Sent occasionally, no spam.{" "}
				<a className="link-base" href="https://buttondown.email/sreetamdas">
					Subscribe via Buttondown
				</a>{" "}
				·{" "}
				<a className="link-base" href="https://buttondown.email/sreetamdas/archive">
					Browse the archive
				</a>{" "}
				·{" "}
				<a className="link-base" href="https://buttondown.email/sreetamdas/rss">
					RSS feed
				</a>
			</p>
			{Renderable}
			<StatsCounter />
		</>
	);
}
