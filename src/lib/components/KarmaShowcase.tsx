"use client";

import { Switch } from "@base-ui/react/switch";
import { Link } from "@tanstack/react-router";
import { useState } from "react";

import { Image } from "@/lib/components/Image";

const KARMA_COLOR_PALETTE = [
	"#FC618D",
	"#5AD4E6",
	"#AF98E6",
	"#FCE566",
	"#7BD88F",
	"#FD9353",
] as const;
const KARMA_LIGHT_COLOR_PALETTE = [
	"#FC618D",
	"#5688C7",
	"#6F42C1",
	"#EEAE11",
	"#2D972F",
	"#FA8D3E",
] as const;

type Props = {
	examples: Array<{
		name: string;
		dark: {
			src: string;
		};
		light: {
			src: string;
		};
	}>;
};
export const KarmaShowcase = ({ examples }: Props) => {
	const [isDefaultTheme, setIsDefaultTheme] = useState(true);

	function handleThemeToggle(checked: boolean) {
		setIsDefaultTheme(checked);
	}

	return (
		<>
			<div className="flex flex-wrap items-center justify-center gap-4 pt-12 sm:justify-between">
				{(isDefaultTheme ? KARMA_COLOR_PALETTE : KARMA_LIGHT_COLOR_PALETTE).map((color) => (
					<div
						key={color}
						data-dark-theme={isDefaultTheme ? isDefaultTheme : undefined}
						className="grid h-28 w-20 place-content-center rounded-global font-mono text-foreground data-[dark-theme=true]:text-background"
						style={{ backgroundColor: color }}
					>
						{color}
					</div>
				))}
			</div>
			<div className="flex flex-wrap justify-center gap-x-8 gap-y-3 py-10">
				<a
					className="link-base"
					href="https://marketplace.visualstudio.com/items?itemName=SreetamD.karma"
				>
					Install from VS Code marketplace
				</a>

				<Link className="link-base" to="/code-image">
					Create a code image
				</Link>

				<a className="link-base" href="https://github.com/sreetamdas/karma">
					View source
				</a>
			</div>
			<div className="flex gap-8 pb-12">
				<p className="sm:shrink-0">Check out examples:</p>
				<ul className="flex flex-wrap gap-x-8 gap-y-2">
					{examples.map(({ name }) => (
						<li key={name.toLowerCase()} className="inline list-none">
							<a className="link-base" href={`#${name.toLowerCase()}`}>
								{name}
							</a>
						</li>
					))}
				</ul>
			</div>
			<div className="flex items-center justify-center">
				<label htmlFor="theme-switch" className="text-[15px] leading-none text-foreground">
					Light mode
				</label>
				<Switch.Root
					id="theme-switch"
					checked={isDefaultTheme}
					onCheckedChange={handleThemeToggle}
					className="relative mx-4 h-[25px] w-[42px] cursor-default rounded-full bg-primary outline-none"
				>
					<Switch.Thumb className="block h-[21px] w-[21px] translate-x-0.5 rounded-full bg-white transition-transform duration-(--transition-duration) will-change-transform data-checked:translate-x-[19px]" />
				</Switch.Root>
				<label htmlFor="theme-switch" className="text-[15px] leading-none text-foreground">
					Dark mode
				</label>
			</div>
			<div className="col-span-full! flex flex-col gap-y-24 pt-24">
				{examples.map(({ name, dark, light }, index) => {
					const image = isDefaultTheme ? dark : light;

					return (
						<article key={name.toLowerCase()} className="flex flex-col items-center">
							<h2 id={name.toLowerCase()} className="font-serif text-5xl font-bold tracking-tight">
								{name}
							</h2>
							<span className="h-auto w-full max-w-[95vw] rounded-global sm:max-w-[75vw]">
								<Image
									src={image.src}
									alt={`Karma ${isDefaultTheme ? "" : "Light "}theme screenshot for ${name}`}
									fetchPriority={index < 3 ? "high" : "auto"}
								/>
							</span>
						</article>
					);
				})}
			</div>
		</>
	);
};
