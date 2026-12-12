import { Link } from "@tanstack/react-router";
import { type HTMLAttributes, Suspense } from "react";

import { ColorSchemeToggle } from "@/lib/domains/colorScheme/client";
import { cn } from "@/lib/helpers/utils";

import { NavbarDesktop } from "./Nav";
import { NavbarMobile } from "./Nav.mobile";

export const Header = ({ className }: HTMLAttributes<HTMLDivElement>) => (
	<div className={cn("sticky top-0 z-20 h-[60px] w-screen max-w-full bg-background", className)}>
		<a
			id="skip-link"
			href="#main-content"
			className="absolute top-8 left-8 h-px w-px -translate-y-full overflow-hidden rounded-global bg-primary p-2 text-background [clip:rect(1px_1px_1px_1px)] visited:no-underline hover:underline hover:decoration-current hover:decoration-solid hover:decoration-2 focus:block focus:h-auto focus:w-auto focus:translate-y-0 focus:[clip:auto] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary focus-visible:outline-dashed dark:text-foreground"
		>
			Skip to main content
		</a>
		<header className="mx-auto grid h-full w-full max-w-(--max-width) grid-cols-[max-content_auto] content-center items-center gap-8 px-4 py-2 sm:px-0">
			<Link to="/" preload="intent" className="grid size-11 items-center link-base">
				<svg
					aria-label="Home"
					width={25}
					height={25}
					viewBox="0 0 25 25"
					xmlns="http://www.w3.org/2000/svg"
					className="fill-primary text-primary"
				>
					<title>Home</title>
					<rect width="25" height="25" rx="6" fill="currentColor" />
				</svg>
			</Link>
			<div className="grid grid-flow-col place-items-center justify-center gap-x-4 justify-self-end">
				<NavbarDesktop />
				<ColorSchemeToggle />
				<Suspense>
					<NavbarMobile />
				</Suspense>
			</div>
		</header>
	</div>
);
