import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";

import { KeebsGallery } from "./-gallery";

test("reserves a photo frame even when Notion has no image dimensions", () => {
	const photo = { name: "Corne", tags: [], image: { url: "/keyboard.jpg" } };
	const html = renderToStaticMarkup(createElement(KeebsGallery, { keebs: [photo] }));
	expect(html).toContain("aspect-4/3");
	expect(html).not.toMatch(/<img[^>]+(?:width|height)=/);
	const enriched = renderToStaticMarkup(
		createElement(KeebsGallery, {
			keebs: [{ ...photo, image: { ...photo.image, width: 800, height: 600 } }],
		}),
	);
	expect(enriched).toContain('width="800"');
	expect(enriched).toContain('height="600"');
});
