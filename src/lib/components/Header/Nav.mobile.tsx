"use client";

import { useLocation } from "@tanstack/react-router";
import { useEffect } from "react";
import { LuMenu } from "react-icons/lu";
import { create } from "zustand";

import { DrawerContent, DrawerRoot, DrawerTitle, DrawerTrigger } from "@/lib/components/Drawer";

import { NavigationItems } from "./NavItems";

type MobileNavDrawerState = {
	open: boolean;
	setOpen: (open: boolean) => void;
};
export const useMobileNavDrawer = create<MobileNavDrawerState>((set) => ({
	open: false,
	setOpen: (open: boolean) => set({ open }),
}));

export const NavbarMobile = () => {
	const { open, setOpen } = useMobileNavDrawer();
	const { pathname } = useLocation();

	useEffect(() => {
		setOpen(false);
	}, [pathname, setOpen]);

	return (
		<DrawerRoot open={open} onOpenChange={setOpen}>
			<div className="contents md:hidden">
				<DrawerTrigger
					render={
						<button
							className="grid size-11 place-items-center text-2xl"
							type="button"
							aria-label={`${open ? "Close" : "Open"} mobile navigation drawer`}
						/>
					}
				>
					<LuMenu />
				</DrawerTrigger>
			</div>
			<DrawerContent
				className="grid w-full items-center sm:max-w-full"
				aria-describedby={undefined}
			>
				<DrawerTitle>Mobile navigation drawer</DrawerTitle>
				<div className="my-8 grid w-min gap-y-6 pl-12 text-2xl">
					<NavigationItems />
				</div>
			</DrawerContent>
		</DrawerRoot>
	);
};
