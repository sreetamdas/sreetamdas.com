import { createFileRoute } from "@tanstack/react-router";

import { SITE_DESCRIPTION, SITE_TITLE_APPEND } from "@/config";
import { LinkTo } from "@/lib/components/Anchor";
import { FoobarEntry } from "@/lib/domains/foobar/Entry";
import { StatsCounter } from "@/lib/domains/PageInteraction/StatsCounter";
import { canonicalUrl, defaultOgImageUrl } from "@/lib/seo";

import { getHomeRenderable } from "./-index.server";

export const Route = createFileRoute("/(main)/")({
	component: Home,
	staleTime: 1000 * 60 * 60 * 24,
	loader: () => {
		return getHomeRenderable();
	},
	head: () => {
		const title = `Hello hello! ${SITE_TITLE_APPEND}`;
		const description = SITE_DESCRIPTION;
		const canonical = canonicalUrl("/");
		const ogImage = defaultOgImageUrl();

		return {
			links: [{ rel: "canonical", href: canonical }],
			meta: [
				{ title },
				{ name: "description", content: description },
				{ property: "og:title", content: `👋 Hello hello! ${SITE_TITLE_APPEND}` },
				{ property: "og:description", content: description },
				{ property: "og:type", content: "website" },
				{ property: "og:url", content: canonical },
				{ property: "og:image", content: ogImage },
				{ name: "twitter:title", content: `👋 Hello hello! ${SITE_TITLE_APPEND}` },
				{ name: "twitter:description", content: description },
				{ name: "twitter:image", content: ogImage },
			],
		};
	},
});

function Home() {
	const { Renderable, selectedPosts } = Route.useLoaderData();
	return (
		<>
			<h1 className="py-20 text-center font-serif text-6xl font-bold">
				Hey, I&apos;m Sreetam! <span aria-hidden="true">👋</span>
			</h1>
			{Renderable}

			<section aria-labelledby="selected-writing" className="pt-16">
				<h2 id="selected-writing" className="font-serif text-4xl font-bold tracking-tight">
					Selected writing
				</h2>
				<ul className="grid gap-8 pt-6">
					{selectedPosts.map(({ title, description, page_slug, page_path, url, published_at }) => (
						<li key={page_slug} className="grid gap-1">
							<LinkTo href={url ?? page_path} className="w-fit font-serif text-2xl font-semibold">
								{title}
							</LinkTo>
							<p className="text-foreground/80">{description}</p>
							<p className="font-mono text-sm text-foreground/60">
								<time dateTime={published_at}>
									{new Date(published_at).toLocaleDateString("en-US", {
										year: "numeric",
										month: "long",
										day: "numeric",
									})}
								</time>
							</p>
						</li>
					))}
				</ul>
				<p className="pt-6">
					<LinkTo href="/blog">All writing →</LinkTo>
				</p>
			</section>

			<section aria-labelledby="projects" className="pt-16">
				<h2 id="projects" className="font-serif text-4xl font-bold tracking-tight">
					Projects
				</h2>
				<ul className="grid gap-6 pt-6">
					<li className="grid gap-1">
						<LinkTo href="/karma" className="w-fit font-serif text-2xl font-semibold">
							Karma
						</LinkTo>
						<p className="text-foreground/80">A colorful VS Code theme by Sreetam Das</p>
					</li>
					<li className="grid gap-1">
						<LinkTo href="/code-image" className="w-fit font-serif text-2xl font-semibold">
							Code image
						</LinkTo>
						<p className="text-foreground/80">
							Turn a snippet into a clean, shareable PNG with the Karma palette
						</p>
					</li>
					<li className="grid gap-1">
						<LinkTo href="/keebs" className="w-fit font-serif text-2xl font-semibold">
							Keebs
						</LinkTo>
						<p className="text-foreground/80">A collection of my mechanical keyboards</p>
					</li>
					<li className="grid gap-1">
						<LinkTo href="/stats" className="w-fit font-serif text-2xl font-semibold">
							Public stats
						</LinkTo>
						<p className="text-foreground/80">
							Privacy-friendly public analytics for this site — no cookies, no personal data
						</p>
					</li>
				</ul>
			</section>

			{/* View count intentionally hidden on the homepage; likes and live viewers stay. */}
			<StatsCounter showViews={false} />
			<FoobarEntry />
		</>
	);
}
