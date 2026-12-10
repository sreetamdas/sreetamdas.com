import { bindings, defineConfig, exports } from "cf/config";

/**
 * Secret-like files were detected but not read or migrated: .env, .env.example, .env.production, .env.staging, dist/server/.dev.vars. Only `secrets.required` entries are migrated.
 * @see https://developers.cloudflare.com/workers/configuration/secrets/
 */

/**
 * Wrangler environments are selected through ctx.mode and the cf --mode flag.
 * @see https://developers.cloudflare.com/workers/wrangler/environments/
 */

/**
 * Environment selection mirrors the repo's existing convention: every deploy script sets
 * CLOUDFLARE_ENV (`staging`, `production`, or unset for local/dev), and the config below
 * returns the matching Worker. This deliberately avoids cf modes (`--mode`), which cannot be
 * forwarded to this repo's `vp build` pipeline (cf only forwards `--mode` for Vite and Astro
 * commands), and keeps a single axis for app logic, migrations, and bindings.
 *
 * Resolved cf-migrate TODOs: the wrangler `preview_database_id` / `preview_id` values reference
 * D1/KV resources that do not exist (verified against the live API: no such databases or
 * namespaces), so no preview-specific bindings are defined. `migrations_dir` is wrangler-only;
 * D1 migrations run through drizzle-kit (`pnpm db:migrate:*`). Durable Object bindings to this
 * Worker's own exports are kept as generated; rewriting call sites to `ctx.exports` is deferred.
 */

export default defineConfig(() => {
	// Unset (local dev, `cf dev`, plain builds) behaves like the old top-level
	// wrangler config: production bindings with local origins.
	const target = process.env.CLOUDFLARE_ENV ?? "dev";
	switch (target) {
		case "staging": {
			return {
				worker: {
					name: "sreetamdas-com-staging",
					compatibilityDate: "2026-06-16",
					compatibilityFlags: ["nodejs_compat"],
					entrypoint: "./src/worker.ts",
					workersDev: true,
					previewUrls: true,
					placement: {
						mode: "smart",
					},
					observability: {
						enabled: true,
						logs: {
							invocationLogs: false,
						},
						traces: {
							enabled: true,
						},
					},
					domains: ["dev.sreetamdas.com", "staging.sreetamdas.com"],
					env: {
						ANALYTICS_PROJECT_SLUG: bindings.text("sreetamdas-com-staging"),
						ANALYTICS_ALLOWED_ORIGINS: bindings.text(
							"https://dev.sreetamdas.com,https://staging.sreetamdas.com",
						),
						D1: bindings.d1({
							name: "sreetamdas_com_staging",
							id: "2a971144-1009-4ee7-9f8f-651cd722402b",
						}),
						KV: bindings.kv({
							id: "2bc6cd0487714be58807514bc7c2003b",
						}),
						STATS: bindings.worker({
							worker: "stats",
						}),
						STATS_RPC: bindings.worker({
							worker: "stats",
							exportName: "StatsRpc",
						}),
						SITE_PRESENCE: bindings.durableObject({
							/**
							 * cf migrate: `SITE_PRESENCE` binds to `PresenceDurableObject`, which this Worker exports. Use `exports.PresenceDurableObject` from `cloudflare:workers` (or `ctx.exports.PresenceDurableObject`) instead: it's typed, and in a Preview it stays inside the Preview. Then remove `SITE_PRESENCE` from `worker.env`.
							 * @see https://developers.cloudflare.com/workers/runtime-apis/context/#exports
							 */
							worker: "sreetamdas-com-staging",
							exportName: "PresenceDurableObject",
						}),
						SLIDE_SESSIONS: bindings.durableObject({
							/**
							 * cf migrate: `SLIDE_SESSIONS` binds to `SlideSessionDurableObject`, which this Worker exports. Use `exports.SlideSessionDurableObject` from `cloudflare:workers` (or `ctx.exports.SlideSessionDurableObject`) instead: it's typed, and in a Preview it stays inside the Preview. Then remove `SLIDE_SESSIONS` from `worker.env`.
							 * @see https://developers.cloudflare.com/workers/runtime-apis/context/#exports
							 */
							worker: "sreetamdas-com-staging",
							exportName: "SlideSessionDurableObject",
						}),
						VIEW_RATE_LIMITER: bindings.rateLimit({
							namespace: "2103",
							simple: {
								limit: 30,
								period: 60,
							},
						}),
						VIEW_REPLAY_LIMITER: bindings.rateLimit({
							namespace: "2104",
							simple: {
								limit: 1,
								period: 10,
							},
						}),
					},
					exports: {
						PresenceDurableObject: exports.durableObject({
							storage: "sqlite",
						}),
						SlideSessionDurableObject: exports.durableObject({
							storage: "sqlite",
						}),
					},
				},
			};
		}
		case "production": {
			return {
				worker: {
					name: "sreetamdas-com-production",
					compatibilityDate: "2026-06-16",
					compatibilityFlags: ["nodejs_compat"],
					entrypoint: "./src/worker.ts",
					workersDev: true,
					previewUrls: true,
					placement: {
						mode: "smart",
					},
					observability: {
						enabled: true,
						logs: {
							invocationLogs: false,
						},
						traces: {
							enabled: true,
						},
					},
					domains: ["sreetamdas.com"],
					env: {
						ANALYTICS_PROJECT_SLUG: bindings.text("sreetamdas-com-prod"),
						ANALYTICS_ALLOWED_ORIGINS: bindings.text("https://sreetamdas.com"),
						D1: bindings.d1({
							name: "sreetamdas_com",
							id: "94e03c24-095b-47e2-bdba-a53027348100",
						}),
						KV: bindings.kv({
							id: "2bc6cd0487714be58807514bc7c2003b",
						}),
						STATS: bindings.worker({
							worker: "stats",
						}),
						STATS_RPC: bindings.worker({
							worker: "stats",
							exportName: "StatsRpc",
						}),
						SITE_PRESENCE: bindings.durableObject({
							/**
							 * cf migrate: `SITE_PRESENCE` binds to `PresenceDurableObject`, which this Worker exports. Use `exports.PresenceDurableObject` from `cloudflare:workers` (or `ctx.exports.PresenceDurableObject`) instead: it's typed, and in a Preview it stays inside the Preview. Then remove `SITE_PRESENCE` from `worker.env`.
							 * @see https://developers.cloudflare.com/workers/runtime-apis/context/#exports
							 */
							worker: "sreetamdas-com-production",
							exportName: "PresenceDurableObject",
						}),
						SLIDE_SESSIONS: bindings.durableObject({
							/**
							 * cf migrate: `SLIDE_SESSIONS` binds to `SlideSessionDurableObject`, which this Worker exports. Use `exports.SlideSessionDurableObject` from `cloudflare:workers` (or `ctx.exports.SlideSessionDurableObject`) instead: it's typed, and in a Preview it stays inside the Preview. Then remove `SLIDE_SESSIONS` from `worker.env`.
							 * @see https://developers.cloudflare.com/workers/runtime-apis/context/#exports
							 */
							worker: "sreetamdas-com-production",
							exportName: "SlideSessionDurableObject",
						}),
						VIEW_RATE_LIMITER: bindings.rateLimit({
							namespace: "2105",
							simple: {
								limit: 30,
								period: 60,
							},
						}),
						VIEW_REPLAY_LIMITER: bindings.rateLimit({
							namespace: "2106",
							simple: {
								limit: 1,
								period: 10,
							},
						}),
					},
					exports: {
						PresenceDurableObject: exports.durableObject({
							storage: "sqlite",
						}),
						SlideSessionDurableObject: exports.durableObject({
							storage: "sqlite",
						}),
					},
				},
			};
		}
		default: {
			return {
				worker: {
					name: "sreetamdas-com",
					compatibilityDate: "2026-06-16",
					compatibilityFlags: ["nodejs_compat"],
					entrypoint: "./src/worker.ts",
					workersDev: true,
					previewUrls: true,
					placement: {
						mode: "smart",
					},
					observability: {
						enabled: true,
						logs: {
							invocationLogs: false,
						},
						traces: {
							enabled: true,
						},
					},
					env: {
						ANALYTICS_PROJECT_SLUG: bindings.text("sreetamdas-com-prod"),
						ANALYTICS_ALLOWED_ORIGINS: bindings.text(
							"https://sreetamdas.com,http://localhost:3000,http://localhost:5173",
						),
						D1: bindings.d1({
							name: "sreetamdas_com",
							id: "94e03c24-095b-47e2-bdba-a53027348100",
						}),
						KV: bindings.kv({
							id: "2bc6cd0487714be58807514bc7c2003b",
						}),
						STATS: bindings.worker({
							worker: "stats",
						}),
						STATS_RPC: bindings.worker({
							worker: "stats",
							exportName: "StatsRpc",
						}),
						SITE_PRESENCE: bindings.durableObject({
							/**
							 * cf migrate: `SITE_PRESENCE` binds to `PresenceDurableObject`, which this Worker exports. Use `exports.PresenceDurableObject` from `cloudflare:workers` (or `ctx.exports.PresenceDurableObject`) instead: it's typed, and in a Preview it stays inside the Preview. Then remove `SITE_PRESENCE` from `worker.env`.
							 * @see https://developers.cloudflare.com/workers/runtime-apis/context/#exports
							 */
							worker: "sreetamdas-com",
							exportName: "PresenceDurableObject",
						}),
						SLIDE_SESSIONS: bindings.durableObject({
							/**
							 * cf migrate: `SLIDE_SESSIONS` binds to `SlideSessionDurableObject`, which this Worker exports. Use `exports.SlideSessionDurableObject` from `cloudflare:workers` (or `ctx.exports.SlideSessionDurableObject`) instead: it's typed, and in a Preview it stays inside the Preview. Then remove `SLIDE_SESSIONS` from `worker.env`.
							 * @see https://developers.cloudflare.com/workers/runtime-apis/context/#exports
							 */
							worker: "sreetamdas-com",
							exportName: "SlideSessionDurableObject",
						}),
						CF_VERSION_METADATA: bindings.versionMetadata(),
						VIEW_RATE_LIMITER: bindings.rateLimit({
							namespace: "2101",
							simple: {
								limit: 30,
								period: 60,
							},
						}),
						VIEW_REPLAY_LIMITER: bindings.rateLimit({
							namespace: "2102",
							simple: {
								limit: 1,
								period: 10,
							},
						}),
					},
					exports: {
						PresenceDurableObject: exports.durableObject({
							storage: "sqlite",
						}),
						SlideSessionDurableObject: exports.durableObject({
							storage: "sqlite",
						}),
					},
				},
			};
		}
	}
});
