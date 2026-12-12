import { createFileRoute } from "@tanstack/react-router";

import { getFoobarRewardPath } from "@/lib/domains/foobar/codes";

export const Route = createFileRoute("/(api)/sandbox")({
	server: {
		handlers: {
			GET: () =>
				new Response(
					`410 Gone. The Sandpack playground has closed.\n${getFoobarRewardPath("gone")}\n`,
					{
						status: 410,
						headers: { "X-Robots-Tag": "noindex" },
					},
				),
		},
	},
});
