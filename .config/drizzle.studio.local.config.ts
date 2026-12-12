import { defineConfig } from "drizzle-kit";
import { readdir, stat } from "node:fs/promises";
import path from "node:path";

const projectRoot = process.cwd();

async function findLocalD1SqliteFile(): Promise<string> {
	const candidateDirs = [
		path.resolve(projectRoot, ".cloudflare/state/v3/d1"),
		path.resolve(projectRoot, ".wrangler/state/v3/d1"),
	];
	let entries: Array<{ dir: string; entry: string }> = [];

	for (const dir of candidateDirs) {
		let names: string[] = [];
		try {
			names = await readdir(dir);
		} catch {
			continue;
		}
		for (const entry of names) {
			entries.push({ dir, entry });
		}
	}

	if (entries.length === 0) {
		throw new Error(
			`No local D1 state found at ${candidateDirs.join(" or ")}. Run \`pnpm db:migrate:local\` first.`,
		);
	}

	const sqliteCandidates = (
		await Promise.all(
			entries.map(async ({ dir, entry }) => {
				const maybeDir = path.join(dir, entry);
				let files: string[] = [];

				try {
					files = await readdir(maybeDir);
				} catch {
					return [];
				}

				const sqliteFiles: string[] = [];
				for (const file of files) {
					if (file.endsWith(".sqlite")) {
						sqliteFiles.push(file);
					}
				}

				return Promise.all(
					sqliteFiles.map(async (file) => {
						const full = path.join(maybeDir, file);
						const sqliteFile = await stat(full);
						return { file: full, mtimeMs: sqliteFile.mtimeMs };
					}),
				);
			}),
		)
	).flat();

	if (sqliteCandidates.length === 0) {
		throw new Error(
			`No local D1 sqlite files found under ${candidateDirs.join(" or ")}. Run \`pnpm db:migrate:local\` first.`,
		);
	}

	sqliteCandidates.sort((a, b) => b.mtimeMs - a.mtimeMs);
	const latest = sqliteCandidates[0];
	if (!latest) {
		throw new Error(`No local D1 sqlite files found under ${candidateDirs.join(" or ")}.`);
	}
	return latest.file;
}

const sqliteFile = await findLocalD1SqliteFile();

export default defineConfig({
	schema: path.join(projectRoot, "src/db/schema.ts"),
	out: path.join(projectRoot, "drizzle/migrations"),
	dialect: "sqlite",
	dbCredentials: {
		url: `file:${sqliteFile}`,
	},
});
