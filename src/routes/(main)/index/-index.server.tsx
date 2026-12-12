import { createServerFn } from "@tanstack/react-start";
import { renderServerComponent } from "@tanstack/react-start/rsc";
import { allBlogPosts, allRootPages } from "content-collections";

import { IS_DEV } from "@/config";
import { MDXContent } from "@/lib/components/MDX";

const rootPages = allRootPages;
const blogPosts = allBlogPosts;

export const getHomeRenderable = createServerFn({ method: "GET" }).handler(async () => {
	const post = rootPages.find((page) => page.page_slug === "introduction");

	if (!post) {
		throw new Error("introduction.mdx is missing");
	}

	const Renderable = await renderServerComponent(
		<MDXContent source={post.raw} mdast={post.mdast} shikiHighlights={post.shikiHighlights} />,
	);

	const selectedPosts = blogPosts
		.flatMap(({ title, description, page_slug, page_path, url, published, published_at }) => {
			if (!IS_DEV && !published) {
				return [];
			}

			return { title, description, page_slug, page_path, url, published_at };
		})
		.toSorted((a, b) => new Date(b.published_at).getTime() - new Date(a.published_at).getTime())
		.slice(0, 3);

	return { Renderable, selectedPosts };
});
