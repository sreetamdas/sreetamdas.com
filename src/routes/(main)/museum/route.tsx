import { createFileRoute, Link } from "@tanstack/react-router";

import { SITE_TITLE_APPEND } from "@/config";
import { MUSEUM_VERSIONS } from "@/lib/domains/museum";
import { StatsCounter } from "@/lib/domains/PageInteraction/StatsCounter";
import { canonicalUrl, defaultOgImageUrl } from "@/lib/seo";

export const Route = createFileRoute("/(main)/museum")({
	component: MuseumPage,
	staleTime: 1000 * 60 * 60 * 24,
	head: () => {
		const title = `Museum ${SITE_TITLE_APPEND}`;
		const description =
			"Past versions of this website, dated and linked to the public commits that introduced them.";
		const canonical = canonicalUrl("/museum");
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

function MuseumPage() {
	return (
		<>
			<h1 className="pt-10 pb-6 font-serif text-[clamp(2rem,14vw,6rem)] font-bold">/museum</h1>
			<p className="max-w-prose pb-4 text-lg leading-8 text-foreground/80">
				Past versions of this website, from my first Next.js commit to the tools I use today.
			</p>
			<p className="max-w-prose pb-12 text-base leading-7 text-foreground/70">
				Browse the full history on{" "}
				<a
					href="https://github.com/sreetamdas/sreetamdas.com"
					className="link-base"
					target="_blank"
					rel="noreferrer"
				>
					GitHub
				</a>
				.
			</p>

			<ol className="divide-y divide-foreground/15 border-y border-foreground/15">
				{MUSEUM_VERSIONS.map((version) => (
					<li key={version.commit} className="grid gap-2 py-6 wrap-anywhere">
						<p className="font-mono text-sm text-foreground/75">
							<time dateTime={version.date}>{version.date}</time>
							<span aria-hidden="true"> · </span>
							<span>{version.commit}</span>
						</p>
						<h2 className="font-serif text-2xl font-medium tracking-tight">{version.title}</h2>
						<p className="max-w-prose leading-7 text-foreground/80">{version.summary}</p>
						<p className="flex flex-wrap gap-x-6 gap-y-2 pt-1 font-mono text-sm">
							<a href={version.commitUrl} className="link-base" target="_blank" rel="noreferrer">
								Commit {version.commit}
							</a>
							{version.route ? (
								<Link to={version.route} className="link-base">
									Open {version.route}
								</Link>
							) : null}
						</p>
						{version.assetNote ? (
							<p className="max-w-prose text-sm leading-6 text-foreground/70">
								{version.assetNote}
							</p>
						) : null}
					</li>
				))}
			</ol>

			<section aria-label="Artifacts you can still open" className="pt-12">
				<h2 className="font-serif text-3xl font-medium tracking-tight">
					Artifacts you can still open
				</h2>
				<p className="max-w-prose pt-3 leading-7 text-foreground/80">
					These files ship with the site today. Open them as plain routes or static assets:
				</p>
				<ul className="grid gap-2 pt-4 font-mono text-sm">
					<li>
						<Link to="/karma" className="link-base">
							/karma
						</Link>
						<span className="text-foreground/60"> — theme showcase with current screenshots</span>
					</li>
					<li>
						<Link to="/code-image" className="link-base">
							/code-image
						</Link>
						<span className="text-foreground/60"> — Karma code image exporter</span>
					</li>
					<li>
						<Link to="/keebs" className="link-base">
							/keebs
						</Link>
						<span className="text-foreground/60"> — keyboards gallery</span>
					</li>
					<li>
						<a href="/karma/karma-card.jpg" className="link-base">
							/karma/karma-card.jpg
						</a>
						<span className="text-foreground/60"> — Karma share image, in use since 2021</span>
					</li>
					<li>
						<a href="/og-image.png" className="link-base">
							/og-image.png
						</a>
						<span className="text-foreground/70"> — default share image</span>
					</li>
				</ul>
			</section>

			<StatsCounter />
		</>
	);
}
