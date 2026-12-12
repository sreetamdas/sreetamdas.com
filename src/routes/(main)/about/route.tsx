import { createFileRoute } from "@tanstack/react-router";

import { SITE_DESCRIPTION, SITE_TITLE_APPEND } from "@/config";
import { FoobarEntry } from "@/lib/domains/foobar/Entry";
import { StatsCounter } from "@/lib/domains/PageInteraction/StatsCounter";
import { canonicalUrl, defaultOgImageUrl } from "@/lib/seo";

import { getAboutRenderable } from "./-about.server";

export const Route = createFileRoute("/(main)/about")({
	component: AboutPage,
	loader: () => {
		return getAboutRenderable();
	},
	head: ({ loaderData }) => {
		const title = `About ${SITE_TITLE_APPEND}`;
		const description = loaderData?.post?.description ?? SITE_DESCRIPTION;
		const canonical = canonicalUrl("/about");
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
	staleTime: 1000 * 60 * 60 * 24,
});

function AboutPage() {
	const { Renderable } = Route.useLoaderData();

	return (
		<>
			<h1 className="pt-10 pb-4 font-serif text-8xl font-bold">/about</h1>
			<p className="max-w-[62ch] pb-12 text-foreground/80">
				Senior software tinkerer from India — React, TypeScript, and mechanical keyboards.
			</p>
			{Renderable}
			<nav aria-label="Elsewhere" className="pt-12">
				<h2 className="font-serif text-2xl font-bold tracking-tight">Elsewhere</h2>
				<ul className="grid gap-2 pt-4">
					<li>
						<a className="link-base" href="https://github.com/sreetamdas/">
							GitHub — code and open source
						</a>
					</li>
					<li>
						<a className="link-base" href="https://twitter.com/_SreetamDas/">
							Twitter — short updates
						</a>
					</li>
					<li>
						<a className="link-base" href="https://www.linkedin.com/in/sreetamdas/">
							LinkedIn — work history
						</a>
					</li>
					<li>
						<a className="link-base" href="mailto:sreetam@sreetamdas.com?subject=Hello%20Sreetam">
							Email — sreetam@sreetamdas.com
						</a>
					</li>
					<li>
						<a className="link-base" href="/resume">
							Resume — read online
						</a>
					</li>
				</ul>
			</nav>
			<StatsCounter />
			<FoobarEntry />
		</>
	);
}
