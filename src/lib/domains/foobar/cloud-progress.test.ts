import { describe, expect, test } from "vitest";

import { hasSavedSummit, isFoobarProgressWithinLimit, mergeFoobarProgress } from "./cloud-progress";
import { initialFoobarData, normalizeFoobarData } from "./store";

test("historical finishers retain visibility controls even if today's hunt is incomplete", () => {
	expect(hasSavedSummit({ completedAt: 42 })).toBe(true);
	expect(hasSavedSummit({ completedAt: null })).toBe(false);
	expect(hasSavedSummit(null)).toBe(false);
});

describe("Foobar cloud progress merge", () => {
	test("combines complementary local and remote progress without erasing either side", () => {
		const result = mergeFoobarProgress(
			{
				...initialFoobarData,
				unlocked: true,
				visited_pages: ["/about"],
				completed: ["unlocked"],
				clues_seen: [{ id: "headers:hint:1", seen_at: 20 }],
			},
			{
				...initialFoobarData,
				konami: true,
				visited_pages: ["/uses", "/about"],
				completed: ["headers"],
				clues_seen: [{ id: "headers:hint:2", seen_at: 30 }],
			},
		);

		expect(result).toMatchObject({
			unlocked: true,
			konami: true,
			visited_pages: ["/about", "/uses"],
			completed: ["unlocked", "headers"],
		});
		expect(result.clues_seen).toEqual([
			{ id: "headers:hint:1", seen_at: 20 },
			{ id: "unlocked:completed", seen_at: null },
			{ id: "headers:hint:2", seen_at: 30 },
			{ id: "headers:completed", seen_at: null },
		]);
	});

	test("keeps the earliest real clue timestamp instead of an imported null", () => {
		const result = mergeFoobarProgress(
			{
				...initialFoobarData,
				clues_seen: [
					{ id: "headers:hint:1", seen_at: null },
					{ id: "headers:hint:2", seen_at: 30 },
				],
			},
			{
				...initialFoobarData,
				clues_seen: [
					{ id: "headers:hint:1", seen_at: 20 },
					{ id: "headers:hint:2", seen_at: 40 },
				],
			},
		);

		expect(result.clues_seen).toEqual([
			{ id: "headers:hint:1", seen_at: 20 },
			{ id: "headers:hint:2", seen_at: 30 },
		]);
	});

	test("normalizes malformed persisted input before merging", () => {
		const result = mergeFoobarProgress(
			{ unlocked: "yes", completed: ["headers", "not-real"] },
			{ completed: ["teapot"], visited_pages: ["/", 7] },
		);

		expect(result.unlocked).toBe(false);
		expect(result.completed).toEqual(["headers", "teapot"]);
		expect(result.visited_pages).toEqual(["/"]);
	});

	test("produces stable JSON so equal progress comparison can skip no-op sync", () => {
		const local = {
			...initialFoobarData,
			unlocked: true,
			visited_pages: ["/foobar", "/about"],
			completed: ["unlocked", "headers"],
		};

		const remote = {
			...initialFoobarData,
			unlocked: true,
			visited_pages: ["/foobar", "/about"],
			completed: ["unlocked", "headers"],
		};

		const merged = mergeFoobarProgress(local, remote);
		const normalizedRemote = normalizeFoobarData(remote);

		expect(JSON.stringify(merged)).toBe(JSON.stringify(normalizedRemote));
	});

	test("produces different JSON when local and cloud progress differ", () => {
		const local = {
			...initialFoobarData,
			unlocked: true,
			completed: ["unlocked"],
		};

		const remote = {
			...initialFoobarData,
			completed: ["headers"],
		};

		const merged = mergeFoobarProgress(local, remote);
		const normalizedRemote = normalizeFoobarData(remote);

		expect(JSON.stringify(merged)).not.toBe(JSON.stringify(normalizedRemote));
	});
});

describe("Foobar cloud progress size limit", () => {
	test("accepts a long real trail and rejects an oversized payload", () => {
		const longTrail = Array.from({ length: 500 }, (_, index) => `/blog/post-${index}`);
		expect(isFoobarProgressWithinLimit({ ...initialFoobarData, visited_pages: longTrail })).toBe(
			true,
		);
		expect(
			isFoobarProgressWithinLimit({ ...initialFoobarData, visited_pages: ["/".repeat(70_000)] }),
		).toBe(false);
	});
});
