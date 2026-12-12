import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { beforeEach, describe, expect, test } from "vitest";

import * as schema from "@/db/schema";

import { FOOBAR_COMPLETION_PREREQUISITES, FOOBAR_REQUIRED_ACHIEVEMENTS } from "./catalog";
import {
	getFoobarCommunity,
	getHuntStatistics,
	getFoobarCertificate,
	loadFoobarProgressState,
	loadFoobarProgress,
	enableFoobarProgress,
	resetFoobarProgress,
	setFoobarPublicProfile,
	syncFoobarProgress,
	type FoobarProgressDb,
} from "./cloud-progress.data.server";
import { initialFoobarData } from "./store";

let db: FoobarProgressDb;

beforeEach(() => {
	const sqlite = new Database(":memory:");
	sqlite.exec(`
		PRAGMA foreign_keys = ON;
		CREATE TABLE user (
			id text PRIMARY KEY NOT NULL,
			name text NOT NULL,
			email text UNIQUE NOT NULL,
			email_verified integer NOT NULL,
			image text,
			created_at integer NOT NULL,
			updated_at integer NOT NULL
		);
		CREATE TABLE foobar_progress (
			user_id text PRIMARY KEY NOT NULL REFERENCES user(id) ON DELETE CASCADE,
			progress_json text NOT NULL,
			completed_at integer,
				public_profile integer DEFAULT 0 NOT NULL,
				sync_enabled integer DEFAULT 1 NOT NULL,
			certificate_id text UNIQUE,
			created_at integer NOT NULL,
			updated_at integer NOT NULL
		);
	`);
	db = drizzle({ client: sqlite });
});

describe("Foobar cloud progress data", () => {
	test("counts active synced hunters once, preserves old finishes and suppresses small groups", async () => {
		for (let i = 0; i < 11; i++) {
			const userId = `hunter-${i}`;
			await addUser(userId, userId);
			await db.insert(schema.foobarProgress).values({
				userId,
				progressJson: JSON.stringify({
					...initialFoobarData,
					unlocked: true,
					completed: i < 5 ? ["headers", "headers", ...(i === 0 ? ["teapot"] : [])] : [],
				}),
				completedAt: i < 5 ? 42 : null,
				syncEnabled: i !== 10,
				createdAt: 1,
				updatedAt: 42,
			});
			if (i === 3) expect(await getHuntStatistics(db)).toBeNull();
		}
		await addUser("visitor", "Visitor");
		await syncFoobarProgress(db, "visitor", initialFoobarData, 10);
		expect(await getHuntStatistics(db)).toEqual({
			hunters: 10,
			finishers: 5,
			discoveries: [{ achievement: "headers", percent: 50 }],
		});
	});

	test("merge-upserts progress and never lets stale writes erase discoveries", async () => {
		await addUser("a", "Ada");
		await syncFoobarProgress(
			db,
			"a",
			{
				...initialFoobarData,
				unlocked: true,
				completed: ["headers"],
			},
			100,
			() => "unused",
		);
		const result = await syncFoobarProgress(
			db,
			"a",
			{
				...initialFoobarData,
				completed: ["teapot"],
			},
			200,
			() => "unused",
		);

		expect(result.progress.unlocked).toBe(true);
		expect(result.progress.completed).toEqual(["teapot", "headers"]);
		expect((await loadFoobarProgress(db, "a"))?.progress).toEqual(result.progress);
	});

	test("keeps both discoveries when two devices sync at the same time", async () => {
		await addUser("a", "Ada");
		await syncFoobarProgress(db, "a", { ...initialFoobarData, completed: ["unlocked"] }, 100);

		// Both calls load the stored row before either writes.
		await Promise.all([
			syncFoobarProgress(db, "a", { ...initialFoobarData, completed: ["headers"] }, 200),
			syncFoobarProgress(db, "a", { ...initialFoobarData, completed: ["teapot"] }, 200),
		]);

		expect((await loadFoobarProgress(db, "a"))?.progress.completed).toEqual(
			expect.arrayContaining(["unlocked", "headers", "teapot"]),
		);
	});

	test("creates one stable certificate and completion timestamp", async () => {
		await addUser("a", "Ada");
		const complete = {
			...initialFoobarData,
			unlocked: true,
			completed: [...FOOBAR_REQUIRED_ACHIEVEMENTS],
		};
		const first = await syncFoobarProgress(db, "a", complete, 100, () => "cert-a");
		const second = await syncFoobarProgress(db, "a", complete, 200, () => "cert-b");

		expect(first).toMatchObject({ completedAt: 100, certificateId: "cert-a" });
		expect(second).toMatchObject({ completedAt: 100, certificateId: "cert-a" });
		expect(await getFoobarCertificate(db, "cert-a")).toEqual({
			name: "Ada",
			completedAt: 100,
			certificateId: "cert-a",
			stars: Object.fromEntries(
				FOOBAR_REQUIRED_ACHIEVEMENTS.map((achievement) => [achievement, "gold"]),
			),
		});
	});

	test("tells gold from silver on a certificate without exposing hint times", async () => {
		await addUser("a", "Ada");
		await syncFoobarProgress(
			db,
			"a",
			{
				...initialFoobarData,
				unlocked: true,
				completed: [...FOOBAR_REQUIRED_ACHIEVEMENTS],
				clues_seen: [{ id: "headers:hint:1", seen_at: 42 }],
			},
			100,
			() => "cert-a",
		);

		const certificate = await getFoobarCertificate(db, "cert-a");
		expect(certificate?.stars.headers).toBe("silver");
		expect(certificate?.stars.teapot).toBe("gold");
		expect(JSON.stringify(certificate)).not.toContain("42");
	});

	test("gives a certificate as soon as every required discovery is present", async () => {
		await addUser("a", "Ada");
		const result = await syncFoobarProgress(
			db,
			"a",
			{ ...initialFoobarData, unlocked: true, completed: [...FOOBAR_COMPLETION_PREREQUISITES] },
			100,
			() => "cert-a",
		);

		expect(result.progress.completed).toContain("completed");
		expect(result.progress.all_achievements).toBe(true);
		expect(result).toMatchObject({ completedAt: 100, certificateId: "cert-a" });
		expect(await getFoobarCertificate(db, "cert-a")).not.toBeNull();
	});

	test("dates a finish from the last required discovery, never the future", async () => {
		await addUser("a", "Ada");
		await addUser("b", "Bea");
		const finishedAt = (finalSeenAt: number) => ({
			...initialFoobarData,
			completed: [...FOOBAR_REQUIRED_ACHIEVEMENTS],
			clues_seen: [
				{ id: "headers:completed", seen_at: 40 },
				{ id: "completed:completed", seen_at: finalSeenAt },
			],
		});

		const past = await syncFoobarProgress(db, "a", finishedAt(80), 100, () => "cert-a");
		const future = await syncFoobarProgress(db, "b", finishedAt(5_000), 100, () => "cert-b");

		expect(past.completedAt).toBe(80);
		expect(future.completedAt).toBe(100);
	});

	test("counts every finished save in the Finishers list, without ranks", async () => {
		await addUser("a", "Ada");
		await addUser("b", "Bea");
		await db.insert(schema.foobarProgress).values({
			userId: "a",
			progressJson: JSON.stringify({
				...initialFoobarData,
				completed: FOOBAR_COMPLETION_PREREQUISITES.filter((id) => id !== "curl"),
			}),
			completedAt: 50,
			certificateId: "cert-legacy",
			publicProfile: true,
			syncEnabled: true,
			createdAt: 50,
			updatedAt: 50,
		});
		await syncFoobarProgress(
			db,
			"b",
			{ ...initialFoobarData, completed: [...FOOBAR_REQUIRED_ACHIEVEMENTS] },
			200,
			() => "cert-b",
		);
		await setFoobarPublicProfile(db, "b", true);

		expect(await getFoobarCommunity(db)).toEqual({
			leaderboard: [
				{ name: "Ada", completedAt: 50, certificateId: "cert-legacy" },
				{ name: "Bea", completedAt: 200, certificateId: "cert-b" },
			],
		});
		expect(await getFoobarCertificate(db, "cert-legacy")).toMatchObject({
			completedAt: 50,
			stars: { completed: "gold" },
		});
	});

	test("lists only opted-in profiles without disclosing the private finisher count", async () => {
		await addUser("a", "Ada");
		await addUser("b", "Bea");
		const complete = { ...initialFoobarData, completed: [...FOOBAR_REQUIRED_ACHIEVEMENTS] };
		await syncFoobarProgress(db, "a", complete, 100, () => "cert-a");
		await syncFoobarProgress(db, "b", complete, 200, () => "cert-b");
		await setFoobarPublicProfile(db, "b", true);

		expect(await getFoobarCommunity(db)).toEqual({
			leaderboard: [{ name: "Bea", completedAt: 200, certificateId: "cert-b" }],
		});
	});

	test("keeps a durable tombstone when cloud sync is disabled", async () => {
		await addUser("a", "Ada");
		await syncFoobarProgress(db, "a", initialFoobarData, 100, () => "unused");
		await resetFoobarProgress(db, "a");

		expect(await loadFoobarProgressState(db, "a")).toEqual({
			cloud: null,
			syncEnabled: false,
		});
	});

	test("rejects a stale sync after cloud sync has been disabled", async () => {
		await addUser("a", "Ada");
		await syncFoobarProgress(db, "a", { ...initialFoobarData, unlocked: true });
		await resetFoobarProgress(db, "a");

		await expect(
			syncFoobarProgress(db, "a", { ...initialFoobarData, completed: ["headers"] }),
		).rejects.toThrow("Foobar cloud sync is disabled");
		expect(await loadFoobarProgressState(db, "a")).toEqual({
			cloud: null,
			syncEnabled: false,
		});
	});

	test("lets deletion win when an earlier sync request is still in flight", async () => {
		await addUser("a", "Ada");
		await syncFoobarProgress(db, "a", { ...initialFoobarData, unlocked: true });

		const staleSync = syncFoobarProgress(db, "a", {
			...initialFoobarData,
			completed: ["headers"],
		});
		await resetFoobarProgress(db, "a");

		await expect(staleSync).rejects.toThrow("Foobar cloud sync is disabled");
		expect(await loadFoobarProgressState(db, "a")).toEqual({
			cloud: null,
			syncEnabled: false,
		});
	});

	test("re-enables cloud sync only through the explicit enable operation", async () => {
		await addUser("a", "Ada");
		await syncFoobarProgress(db, "a", { ...initialFoobarData, unlocked: true });
		await resetFoobarProgress(db, "a");

		const enabled = await enableFoobarProgress(db, "a", {
			...initialFoobarData,
			completed: ["headers"],
		});

		expect(enabled.progress.completed).toEqual(["headers"]);
		expect(await loadFoobarProgressState(db, "a")).toEqual({
			cloud: enabled,
			syncEnabled: true,
		});
	});

	test("does not let a stale profile update mutate a disabled tombstone", async () => {
		await addUser("a", "Ada");
		await syncFoobarProgress(db, "a", initialFoobarData);
		await resetFoobarProgress(db, "a");

		expect(await setFoobarPublicProfile(db, "a", true)).toBe(false);
		const enabled = await enableFoobarProgress(db, "a", initialFoobarData);
		expect(enabled.publicProfile).toBe(false);
	});
});

async function addUser(id: string, name: string) {
	await db.insert(schema.authUser).values({
		id,
		name,
		email: `${id}@example.com`,
		emailVerified: true,
		createdAt: new Date(0),
		updatedAt: new Date(0),
	});
}
