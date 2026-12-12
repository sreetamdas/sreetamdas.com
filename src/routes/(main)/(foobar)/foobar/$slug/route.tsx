/**
 * Dynamic achievement route for /foobar. Valid slugs are derived from
 * reward addresses so the router doesn't load badge icons on every page.
 */
import { createFileRoute, notFound } from "@tanstack/react-router";

import { SITE_TITLE_APPEND } from "@/config";
import { FOOBAR_REWARD_ADDRESSES } from "@/lib/domains/foobar/codes";
import { FoobarSchrodinger } from "@/lib/domains/foobar/DashboardClient";
import { type FoobarFlagPageSlug } from "@/lib/domains/foobar/flags";

export const Route = createFileRoute("/(main)/(foobar)/foobar/$slug")({
	component: FoobarCompletedPage,
	staleTime: 1000 * 60 * 60 * 24,
	params: {
		parse: (params) => {
			if (!isFoobarPageSlug(params.slug)) {
				throw notFound();
			}

			return { slug: params.slug };
		},
	},
	loader: ({ params: { slug } }) => {
		return { slug };
	},
	head: () => ({ meta: [{ title: `/foobar ${SITE_TITLE_APPEND}` }] }),
});

function FoobarCompletedPage() {
	const { slug } = Route.useLoaderData();

	return <FoobarSchrodinger completed_page={slug} />;
}

function isFoobarPageSlug(slug: string): slug is Exclude<FoobarFlagPageSlug, "/"> {
	return Object.values(FOOBAR_REWARD_ADDRESSES).some((address) => address === slug);
}
