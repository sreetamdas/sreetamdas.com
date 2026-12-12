import { notFound } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { renderServerComponent } from "@tanstack/react-start/rsc";
import { allBlogPosts } from "content-collections";

import { IS_DEV } from "@/config";
import { MDXContent } from "@/lib/components/MDX";
import { InfoBlock } from "@/lib/components/sink";
import { Gradient } from "@/lib/components/Typography";
import { ChameleonHighlight, Sparkles } from "@/lib/components/TypographyClient";
import { shouldServeBlogPost } from "@/lib/content/visibility";

import {
	HighlightWithUseEffect,
	HighlightWithUseInterval,
} from "../-chameleon-text/componentsClient";

const blogPosts = allBlogPosts;

export type BlogPost = (typeof blogPosts)[number];

function getBlogContent(slug: string, includeDrafts: boolean): BlogPost {
	const post = blogPosts.find((page) => page.page_slug === slug);

	if (!post || !shouldServeBlogPost(post, { includeDrafts })) {
		throw notFound();
	}

	return post;
}

export const getBlogRenderable = createServerFn({ method: "GET" })
	.validator((data) => {
		if (typeof data !== "object" || data === null || !("slug" in data)) {
			throw new Error("Invalid blog slug payload");
		}

		if (typeof data.slug !== "string") {
			throw new Error("Invalid blog slug payload");
		}

		return { slug: data.slug };
	})
	.handler(async ({ data }) => {
		const post = getBlogContent(data.slug, IS_DEV);
		const visiblePosts = blogPosts
			.filter((candidate) => shouldServeBlogPost(candidate, { includeDrafts: IS_DEV }))
			.toSorted((a, b) => new Date(b.published_at).getTime() - new Date(a.published_at).getTime());
		const currentIndex = visiblePosts.findIndex(
			(candidate) => candidate.page_slug === post.page_slug,
		);
		const newerPost = currentIndex > 0 ? visiblePosts[currentIndex - 1] : undefined;
		const olderPost =
			currentIndex >= 0 && currentIndex < visiblePosts.length - 1
				? visiblePosts[currentIndex + 1]
				: undefined;

		const Renderable = await renderServerComponent(
			<MDXContent
				source={post.raw}
				mdast={post.mdast}
				shikiHighlights={post.shikiHighlights}
				components={{
					ChameleonHighlight,
					Gradient,
					InfoBlock,
					Sparkles,

					HighlightWithUseEffect,
					HighlightWithUseInterval,
				}}
			/>,
		);

		return {
			post: {
				title: post.title,
				seo_title: post.seo_title,
				description: post.description,
				page_path: post.page_path,
				page_slug: post.page_slug,
				published_at: post.published_at,
				reading_time: post.reading_time,
				image: post.image,
				tags: post.tags,
				tagSlugs: post.tagSlugs,
			},
			adjacent: {
				newer: newerPost
					? {
							title: newerPost.title,
							page_path: newerPost.page_path,
							page_slug: newerPost.page_slug,
						}
					: null,
				older: olderPost
					? {
							title: olderPost.title,
							page_path: olderPost.page_path,
							page_slug: olderPost.page_slug,
						}
					: null,
			},
			Renderable,
		};
	});
