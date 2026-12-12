/*
 * Preview deploys through the cf CLI.
 * - `dev` branch: migrate the staging D1 and deploy the staging Worker.
 * - Other branches: upload a Worker Preview from the prebuilt output.
 */
import { spawnSync } from "node:child_process";

const branch = process.env.WORKERS_CI_BRANCH ?? "";
const stagingDatabaseId = "2a971144-1009-4ee7-9f8f-651cd722402b";

function runCf(args, options = {}) {
	const result = spawnSync("cf", args, {
		...options,
		encoding: "utf-8",
	});

	if (result.stdout) {
		process.stdout.write(result.stdout);
	}

	if (result.stderr) {
		process.stderr.write(result.stderr);
	}

	if (result.error) {
		throw result.error;
	}

	return result;
}

function runRequiredCf(args, options = {}) {
	const result = runCf(args, options);

	if (result.status !== 0) {
		process.exit(result.status ?? 1);
	}
}

function deployStaging() {
	runRequiredCf(["deploy", "--prebuilt"], {
		env: { ...process.env, CLOUDFLARE_ENV: "staging" },
	});
}

if (branch === "dev") {
	runRequiredCf(["d1", "query", stagingDatabaseId, "--sql", "SELECT 1"]);
	const migration = spawnSync("node", ["scripts/migrate-d1.mjs"], {
		encoding: "utf-8",
		env: { ...process.env, CLOUDFLARE_ENV: "staging" },
		stdio: "inherit",
	});
	if (migration.status !== 0) process.exit(migration.status ?? 1);

	deployStaging();
} else if (branch) {
	runRequiredCf(["previews", "deploy", "--prebuilt", "--preview-name", branch]);
} else {
	runRequiredCf(["previews", "deploy", "--prebuilt"]);
}
