import type { PodcastListeningRecord } from "./-data";

/**
 * Pure derivations and formatting for /podcasts. Every number printed on
 * the page comes through one of these functions so the claims stay
 * traceable to -data.ts fields; the route components only lay them out.
 */

export type TimeSavedBreakdown = {
	variableSpeed: number;
	trimSilence: number;
	skipping: number;
	autoSkipping: number;
};

export type MonthlyEntry = {
	month: string;
	hours: number;
};

export type WaterfallRow = {
	key: "listened" | "speed" | "trim" | "skipping" | "audio";
	label: string;
	seconds: number;
	startPercent: number;
	widthPercent: number;
};

export type TopShowsSummary = {
	topShows: PodcastListeningRecord[];
	topHours: number;
	topSharePercent: number;
	restHours: number;
	restSharePercent: number;
	restShowCount: number;
};

export type MonthlyInsights = {
	peak: MonthlyEntry;
	zeroMonths: MonthlyEntry[];
	average2025: number;
	average2026JanToNov: number;
	maxHours: number;
};

export type YearAverage = {
	label: string;
	hours: number;
};

export type LedgerScales = {
	maxEpisodes: number;
	maxHours: number;
	maxAverageMinutes: number;
};

const MONTH_NAMES = [
	"Jan",
	"Feb",
	"Mar",
	"Apr",
	"May",
	"Jun",
	"Jul",
	"Aug",
	"Sep",
	"Oct",
	"Nov",
	"Dec",
] as const;

const MONTH_NAMES_LONG = [
	"January",
	"February",
	"March",
	"April",
	"May",
	"June",
	"July",
	"August",
	"September",
	"October",
	"November",
	"December",
] as const;

const countFormatter = new Intl.NumberFormat("en-US");

function daysAndHours(seconds: number): { days: number; hours: number } {
	const days = Math.floor(seconds / 86_400);
	const hours = Math.floor((seconds % 86_400) / 3_600);
	return { days, hours };
}

export function formatDaysHours(seconds: number): string {
	const { days, hours } = daysAndHours(seconds);
	if (days > 0 && hours > 0) {
		return `${days}d ${hours}h`;
	}
	if (days > 0) {
		return `${days}d`;
	}
	return `${hours}h`;
}

export function formatDaysHoursLong(seconds: number): string {
	const { days, hours } = daysAndHours(seconds);
	if (days > 0 && hours > 0) {
		return `${days} day${days === 1 ? "" : "s"} and ${hours} hour${hours === 1 ? "" : "s"}`;
	}
	if (days > 0) {
		return `${days} day${days === 1 ? "" : "s"}`;
	}
	return `${hours} hour${hours === 1 ? "" : "s"}`;
}

export function formatDaysHoursWords(seconds: number): string {
	const { days, hours } = daysAndHours(seconds);
	if (days > 0 && hours > 0) {
		return `${days} day${days === 1 ? "" : "s"} ${hours} hour${hours === 1 ? "" : "s"}`;
	}
	if (days > 0) {
		return `${days} day${days === 1 ? "" : "s"}`;
	}
	return `${hours} hour${hours === 1 ? "" : "s"}`;
}

export function formatWholeDays(seconds: number): string {
	const days = Math.round(seconds / 86_400);
	return `${days} day${days === 1 ? "" : "s"}`;
}

export function formatHoursMinutes(seconds: number): string {
	const hours = Math.floor(seconds / 3_600);
	const minutes = Math.floor((seconds % 3_600) / 60);
	if (hours > 0 && minutes > 0) {
		return `${hours}h ${minutes}m`;
	}
	if (hours > 0) {
		return `${hours}h`;
	}
	return `${minutes}m`;
}

export function formatHours(hours: number): string {
	return `${hours.toFixed(1)}h`;
}

export function formatMinutes(minutes: number): string {
	return `${Math.round(minutes)} min`;
}

export function formatCount(value: number): string {
	return countFormatter.format(value);
}

export function formatDayMonth(isoDate: string): string {
	const month = MONTH_NAMES[Number(isoDate.slice(5, 7)) - 1] ?? "";
	return `${Number(isoDate.slice(8, 10))} ${month}`;
}

export function formatMonthYear(isoDate: string): string {
	const month = MONTH_NAMES[Number(isoDate.slice(5, 7)) - 1] ?? "";
	return `${month} ${isoDate.slice(0, 4)}`;
}

export function formatMonthYearLong(isoDate: string): string {
	const month = MONTH_NAMES_LONG[Number(isoDate.slice(5, 7)) - 1] ?? "";
	return `${month} ${isoDate.slice(0, 4)}`;
}

export function formatFullDate(isoDate: string): string {
	const month = MONTH_NAMES_LONG[Number(isoDate.slice(5, 7)) - 1] ?? "";
	const day = Number(isoDate.slice(8, 10));
	return `${day} ${month} ${isoDate.slice(0, 4)}`;
}

export function totalTimeSavedSeconds(timeSaved: TimeSavedBreakdown): number {
	return (
		timeSaved.variableSpeed + timeSaved.trimSilence + timeSaved.skipping + timeSaved.autoSkipping
	);
}

export function audioThroughSeconds(
	listenedSeconds: number,
	timeSaved: TimeSavedBreakdown,
): number {
	return listenedSeconds + totalTimeSavedSeconds(timeSaved);
}

export function audioThroughRatio(listenedSeconds: number, timeSaved: TimeSavedBreakdown): number {
	if (listenedSeconds <= 0) {
		return 0;
	}
	return audioThroughSeconds(listenedSeconds, timeSaved) / listenedSeconds;
}

export function buildWaterfall(
	listenedSeconds: number,
	timeSaved: TimeSavedBreakdown,
): WaterfallRow[] {
	const audioSeconds = audioThroughSeconds(listenedSeconds, timeSaved);
	const segments: { key: WaterfallRow["key"]; label: string; seconds: number }[] = [
		{ key: "listened", label: "Time spent listening", seconds: listenedSeconds },
		{ key: "speed", label: "Saved by playback speed", seconds: timeSaved.variableSpeed },
		{ key: "trim", label: "Saved by trimming silence", seconds: timeSaved.trimSilence },
		{
			key: "skipping",
			label: "Saved by skipping",
			seconds: timeSaved.skipping + timeSaved.autoSkipping,
		},
	];
	let startPercent = 0;
	const rows: WaterfallRow[] = segments.map((segment) => {
		const widthPercent = audioSeconds > 0 ? (segment.seconds / audioSeconds) * 100 : 0;
		const row: WaterfallRow = {
			key: segment.key,
			label: segment.label,
			seconds: segment.seconds,
			startPercent,
			widthPercent,
		};
		startPercent += widthPercent;
		return row;
	});
	rows.push({
		key: "audio",
		label: "Audio covered",
		seconds: audioSeconds,
		startPercent: 0,
		widthPercent: 100,
	});
	return rows;
}

export function averageMinutesPerEpisode(
	record: Pick<PodcastListeningRecord, "progressEpisodes" | "progressHours">,
): number {
	if (record.progressEpisodes <= 0) {
		return 0;
	}
	return (record.progressHours * 60) / record.progressEpisodes;
}

export function getTopShowsByProgressHours(
	records: PodcastListeningRecord[],
	limit = 5,
): PodcastListeningRecord[] {
	return records.toSorted((a, b) => b.progressHours - a.progressHours).slice(0, limit);
}

export function sharePercent(part: number, total: number): number {
	if (total <= 0) {
		return 0;
	}
	return (part / total) * 100;
}

export function summarizeTopShows(
	records: PodcastListeningRecord[],
	library: { progressHours: number; podcastsWithProgress: number },
	limit = 5,
): TopShowsSummary {
	const topShows = getTopShowsByProgressHours(records, limit);
	const topHours = topShows.reduce((sum, record) => sum + record.progressHours, 0);
	const restHours = library.progressHours - topHours;
	return {
		topShows,
		topHours,
		topSharePercent: sharePercent(topHours, library.progressHours),
		restHours,
		restSharePercent: sharePercent(restHours, library.progressHours),
		restShowCount: library.podcastsWithProgress - topShows.length,
	};
}

function averageHours(entries: MonthlyEntry[]): number {
	if (entries.length === 0) {
		return 0;
	}
	return entries.reduce((sum, entry) => sum + entry.hours, 0) / entries.length;
}

export function getMonthlyInsights(entries: MonthlyEntry[]): MonthlyInsights {
	const peak = entries.reduce<MonthlyEntry>(
		(best, entry) => (entry.hours > best.hours ? entry : best),
		{ month: "", hours: 0 },
	);
	return {
		peak,
		zeroMonths: entries.filter((entry) => entry.hours === 0),
		average2025: averageHours(entries.filter((entry) => entry.month.startsWith("2025-"))),
		average2026JanToNov: averageHours(
			entries.filter((entry) => entry.month.startsWith("2026-") && entry.month !== "2026-12"),
		),
		maxHours: peak.hours,
	};
}

export function getYearAverages(entries: MonthlyEntry[]): YearAverage[] {
	const insights = getMonthlyInsights(entries);
	return [
		{ label: "2025 average", hours: insights.average2025 },
		{ label: "2026 Jan–Nov average", hours: insights.average2026JanToNov },
	];
}

export function getLedgerScales(records: PodcastListeningRecord[]): LedgerScales {
	let maxEpisodes = 0;
	let maxHours = 0;
	let maxAverageMinutes = 0;
	for (const record of records) {
		maxEpisodes = Math.max(maxEpisodes, record.progressEpisodes);
		maxHours = Math.max(maxHours, record.progressHours);
		maxAverageMinutes = Math.max(maxAverageMinutes, averageMinutesPerEpisode(record));
	}
	return { maxEpisodes, maxHours, maxAverageMinutes };
}

export function barWidthPercent(value: number, max: number): number {
	if (max <= 0 || value <= 0) {
		return 0;
	}
	return Math.min(100, Math.max(2, (value / max) * 100));
}

export function inclusiveDays(fromIso: string, toIso: string): number {
	const from = Date.parse(`${fromIso}T00:00:00Z`);
	const to = Date.parse(`${toIso}T00:00:00Z`);
	return Math.round((to - from) / 86_400_000) + 1;
}

export function artworkUrl(uuid: string): string {
	return `https://static.pocketcasts.com/discover/images/webp/200/${uuid}.webp`;
}

export function pocketCastsUrl(uuid: string): string {
	return `https://pca.st/podcast/${uuid}`;
}
