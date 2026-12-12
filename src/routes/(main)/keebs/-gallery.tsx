/*
 * Accessible keyboard gallery for /keebs.
 *
 * Text-first, single-column viewer: one figure with a real caption at a time,
 * previous/next buttons plus ArrowLeft/ArrowRight/Home/End handling, and an
 * aria-live status announcement. Unenriched images omit width/height entirely
 * (no fake dimensions); layout is stabilized with a fixed-ratio frame
 * so the page does not collapse while the image loads.
 */
"use client";

import { useCallback, useState } from "react";

import { Image } from "@/lib/components/Image";

import { hasKeebImageDimensions, type KeebEntry } from "./-keebs.shared";

type Props = {
	keebs: Array<KeebEntry>;
};

export function KeebsGallery({ keebs }: Props) {
	const [activeIndex, setActiveIndex] = useState(0);

	const total = keebs.length;
	const goTo = useCallback(
		(next: number) => {
			if (total === 0) return;
			setActiveIndex(((next % total) + total) % total);
		},
		[total],
	);

	const handleKeyDown = useCallback(
		(event: React.KeyboardEvent) => {
			if (event.key === "ArrowRight") {
				event.preventDefault();
				goTo(activeIndex + 1);
			} else if (event.key === "ArrowLeft") {
				event.preventDefault();
				goTo(activeIndex - 1);
			} else if (event.key === "Home") {
				event.preventDefault();
				goTo(0);
			} else if (event.key === "End") {
				event.preventDefault();
				goTo(total - 1);
			}
		},
		[activeIndex, goTo, total],
	);

	const active = keebs[activeIndex];
	if (!active) {
		return <p className="pb-8">Keyboard data is temporarily unavailable.</p>;
	}

	const enriched = hasKeebImageDimensions(active);

	return (
		<section
			aria-roledescription="carousel"
			aria-label="Keyboards gallery"
			className="grid gap-6 outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-secondary focus-visible:outline-dashed"
		>
			<output aria-live="polite" className="block font-mono text-sm text-foreground/70">
				Showing {activeIndex + 1} of {total}: {active.name}
			</output>

			<figure className="grid gap-4">
				<div className="flex flex-wrap items-center justify-between gap-3">
					<h2 className="pt-0 font-serif text-3xl font-medium tracking-tight">{active.name}</h2>
					<span className="flex flex-wrap justify-end gap-2">
						{active.tags.map((tag) => (
							<span
								key={tag.name}
								className="rounded-global bg-primary px-2 py-0 font-mono text-sm text-background"
							>
								{tag.name}
							</span>
						))}
					</span>
				</div>

				{active.image.url ? (
					<Image
						removeWrapper
						className="aspect-4/3 h-auto w-full rounded-global bg-karma-lavender/15 object-contain"
						src={active.image.url}
						alt={`${active.name} mechanical keyboard`}
						height={enriched ? active.image.height : undefined}
						width={enriched ? active.image.width : undefined}
					/>
				) : null}

				<figcaption className="max-w-prose text-base leading-7 text-foreground/80">
					{active.name}
					{active.tags.length > 0 ? ` — ${active.tags.map((tag) => tag.name).join(", ")}` : null}
				</figcaption>
			</figure>

			<div className="flex flex-wrap items-center gap-4">
				<button
					type="button"
					onClick={() => goTo(activeIndex - 1)}
					onKeyDown={handleKeyDown}
					aria-label="Previous keyboard"
					className="min-h-11 rounded-global border border-foreground/20 px-4 py-2 font-mono text-sm transition-colors hover:border-primary hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary focus-visible:outline-dashed"
				>
					← Previous
				</button>
				<button
					type="button"
					onClick={() => goTo(activeIndex + 1)}
					onKeyDown={handleKeyDown}
					aria-label="Next keyboard"
					className="min-h-11 rounded-global border border-foreground/20 px-4 py-2 font-mono text-sm transition-colors hover:border-primary hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary focus-visible:outline-dashed"
				>
					Next →
				</button>
			</div>

			<ol className="flex flex-wrap gap-2">
				{keebs.map((keeb, index) => (
					<li key={keeb.name.toLowerCase()} className="list-none">
						<button
							type="button"
							onClick={() => goTo(index)}
							onKeyDown={handleKeyDown}
							aria-label={`Show ${keeb.name}`}
							aria-current={index === activeIndex ? "true" : undefined}
							className={`min-h-11 rounded-global link-base px-3 py-1 font-mono text-sm ${
								index === activeIndex ? "text-primary" : "text-foreground/70"
							}`}
						>
							{index + 1}
						</button>
					</li>
				))}
			</ol>
		</section>
	);
}
