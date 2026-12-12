import { createFileRoute, Link } from "@tanstack/react-router";

import { SITE_TITLE_APPEND } from "@/config";
import { StatsCounter } from "@/lib/domains/PageInteraction/StatsCounter";
import { WORKSHOP_PROJECTS } from "@/lib/domains/workshop";
import { canonicalUrl, defaultOgImageUrl } from "@/lib/seo";

export const Route = createFileRoute("/(main)/workshop")({
	component: WorkshopPage,
	staleTime: 1000 * 60 * 60 * 24,
	head: () => {
		const title = `Workshop ${SITE_TITLE_APPEND}`;
		const description =
			"A small workshop of maintained projects: code images, themes, keyboards, and site history.";
		const canonical = canonicalUrl("/workshop");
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

function WorkshopPage() {
	return (
		<>
			<h1 className="pt-10 pb-6 font-serif text-[clamp(2rem,14vw,6rem)] font-bold">/workshop</h1>
			<p className="max-w-prose pb-12 text-lg leading-8 text-foreground/80">
				A small shelf of things I maintain, from the colours in my editor to the keyboards on my
				desk.
			</p>

			<ul className="divide-y divide-foreground/15 border-y border-foreground/15">
				{WORKSHOP_PROJECTS.map((project) => (
					<li key={project.href} className="py-6">
						<Link
							to={project.href}
							className="w-fit link-base font-serif text-3xl font-medium tracking-tight"
						>
							{project.name}
						</Link>
						<p className="mt-2 max-w-prose leading-7 text-foreground/80">{project.blurb}</p>
						<p className="mt-2 font-mono text-sm text-foreground/75">
							<span aria-hidden="true">→ </span>
							{project.href}
						</p>
					</li>
				))}
			</ul>

			<StatsCounter />
		</>
	);
}
