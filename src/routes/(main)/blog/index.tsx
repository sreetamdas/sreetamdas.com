import { createFileRoute } from "@tanstack/react-router";

import { SITE_DESCRIPTION, SITE_TITLE_APPEND } from "@/config";
import { LinkTo } from "@/lib/components/Anchor";
import { canonicalUrl, defaultOgImageUrl } from "@/lib/seo";

import { getBlogArchiveRenderable } from "./-index.server";

export const Route = createFileRoute("/(main)/blog/")({
	component: BlogArchivePage,
	staleTime: 1000 * 60 * 60 * 24,
	loader: () => getBlogArchiveRenderable(),
	head: () => {
		const title = `Blog archive ${SITE_TITLE_APPEND}`;
		const description = SITE_DESCRIPTION;
		const canonical = canonicalUrl("/blog");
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

function BlogArchivePage() {
	const { Renderable } = Route.useLoaderData();

	return (
		<>
			<h1 className="pt-10 pb-4 font-serif text-8xl font-bold">/blog</h1>
			<p className="max-w-[62ch] text-foreground/80">
				Newest first, grouped by year. Long-form notes on React, TypeScript, and the web.
			</p>
			<p className="pt-4 pb-16">
				<LinkTo href="/blog/tag">Browse by tag →</LinkTo>
			</p>
			{Renderable}
		</>
	);
}
