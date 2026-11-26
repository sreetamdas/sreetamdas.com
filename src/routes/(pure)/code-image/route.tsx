import { createFileRoute, Link } from "@tanstack/react-router";
import { ImArrowUpRight2 } from "react-icons/im";

import { SITE_TITLE_APPEND } from "@/config";
import { canonicalUrl, defaultOgImageUrl } from "@/lib/seo";

import { CodeImageClient } from "./-client";

export const Route = createFileRoute("/(pure)/code-image")({
	component: CodeImagePage,
	head: () => {
		const title = `Code Image ${SITE_TITLE_APPEND}`;
		const description =
			"Create polished Karma-themed code images locally in your browser. No uploads, accounts, or sharing links.";
		const canonical = canonicalUrl("/code-image");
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

function CodeImagePage() {
	return (
		<section className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
			<header className="max-w-2xl">
				<h1 className="font-serif text-5xl leading-none font-bold tracking-tight sm:text-6xl">
					Code, in Karma.
				</h1>
				<p className="mt-5 max-w-xl text-base leading-7 text-foreground/75 sm:text-lg">
					Turn a snippet into a clean, shareable PNG with the Karma palette. Everything stays in
					this browser—your code is never uploaded.
				</p>
				<Link
					to="/karma"
					className="mt-4 inline-flex min-h-11 items-center gap-1 link-base text-sm text-foreground"
				>
					About the Karma theme
					<ImArrowUpRight2 aria-hidden="true" className="size-4" />
				</Link>
			</header>

			<div className="mt-10 border-t border-foreground/15 pt-6 sm:mt-14">
				<CodeImageClient />
			</div>
		</section>
	);
}
