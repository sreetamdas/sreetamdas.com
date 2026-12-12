import { createServerFn } from "@tanstack/react-start";
import { renderServerComponent } from "@tanstack/react-start/rsc";
import { staticFunctionMiddleware } from "@tanstack/start-static-server-functions";

import { getKeebsFromNotion } from "@/lib/domains/keebs";

import { KeebsGallery } from "./-gallery";

export const getKeebsRenderable = createServerFn({ method: "GET" })
	.middleware([staticFunctionMiddleware])
	.handler(async () => {
		const keebs = await getKeebsFromNotion();
		const Renderable = await renderServerComponent(<KeebsGallery keebs={keebs} />);

		return { Renderable };
	});

/*
 * Keebs list rendering lives in `-gallery.tsx` so the empty state, the
 * accessible carousel, and the no-fake-dimensions image handling stay in one
 * client component. This server module only fetches and serializes data.
 */
