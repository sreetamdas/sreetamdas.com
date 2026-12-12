import { createServerFn } from "@tanstack/react-start";
import { renderServerComponent } from "@tanstack/react-start/rsc";
import { allBlogPosts } from "content-collections";

import { IS_DEV } from "@/config";
import { LinkTo } from "@/lib/components/Anchor";

const blogPosts = allBlogPosts;

export const getBlogArchiveRenderable = createServerFn({ method: "GET" }).handler(async () => {
	const blog_posts_previews = blogPosts
		.flatMap(
			({
				title,
				description,
				page_slug,
				page_path,
				url,
				published,
				published_at,
				reading_time,
			}) => {
				if (!IS_DEV && !published) {
					return [];
				}

				return {
					title,
					description,
					page_slug,
					page_path,
					published_at,
					reading_time,
					url,
				};
			},
		)
		.toSorted((a, b) => new Date(b.published_at).getTime() - new Date(a.published_at).getTime());

	const byYear = new Map<string, typeof blog_posts_previews>();
	for (const preview of blog_posts_previews) {
		const year = String(new Date(preview.published_at).getFullYear());
		const existing = byYear.get(year) ?? [];
		existing.push(preview);
		byYear.set(year, existing);
	}
	const years = [...byYear.keys()].toSorted((a, b) => Number(b) - Number(a));

	const Renderable = await renderServerComponent(
		<div className="grid gap-16">
			{years.map((year) => (
				<section key={year} aria-labelledby={`year-${year}`}>
					<h2
						id={`year-${year}`}
						className="pb-6 font-mono text-sm tracking-widest text-foreground/60 uppercase"
					>
						{year}
					</h2>
					<div className="grid gap-10">
						{byYear
							.get(year)
							?.map(
								({ title, description, page_slug, page_path, published_at, reading_time, url }) => (
									<article key={page_slug} className="group grid gap-y-2">
										<LinkTo
											href={url ?? page_path}
											className="w-fit bg-size-[0_4px] bg-position-[100%_85%] hover:bg-size-[100%_4px] hover:bg-position-[0_85%] hover:no-underline"
										>
											<h3 className="w-fit font-serif text-[32px] leading-tight font-semibold tracking-tight group-hover:gradient">
												{title}
											</h3>
										</LinkTo>
										<p className="text-foreground/80">{description}</p>

										<div className="flex justify-start gap-x-6">
											<p className="font-mono text-sm text-foreground/60">
												<time dateTime={published_at}>
													{new Date(published_at).toLocaleDateString("en-US", {
														year: "numeric",
														month: "long",
														day: "numeric",
													})}
												</time>
											</p>
											{reading_time ? (
												<p className="text-sm text-foreground/60">{reading_time} min read</p>
											) : null}
										</div>
									</article>
								),
							)}
					</div>
				</section>
			))}
		</div>,
	);

	return { Renderable };
});
