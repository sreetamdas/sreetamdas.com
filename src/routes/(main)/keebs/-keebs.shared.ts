/*
 * Client-safe keeb shapes and dimension guard. This module has no server
 * imports so `-gallery.tsx` can bundle it; `keebs.ts` remains server-only.
 */

import type { KeebDetails, KeebDetailsFromNotion } from "@/lib/domains/Imgur";

export type KeebEntry = KeebDetails | KeebDetailsFromNotion;

/**
 * True when Imgur enrichment supplied real width/height. Narrows
 * `KeebEntry` to the enriched shape without ever synthesizing numbers:
 * unenriched entries keep no dimensions so `<img>` omits the attributes.
 */
export function hasKeebImageDimensions(entry: KeebEntry): entry is KeebDetails {
	if (!("height" in entry.image) || !("width" in entry.image)) {
		return false;
	}

	const imageRecord: Record<string, unknown> = entry.image;
	const height: unknown = imageRecord["height"];
	const width: unknown = imageRecord["width"];
	return (
		typeof height === "number" &&
		Number.isFinite(height) &&
		height > 0 &&
		typeof width === "number" &&
		Number.isFinite(width) &&
		width > 0
	);
}
