import {
	HEATMAP_SUMMARY,
	LIFETIME_LISTENED_SECONDS,
	LIBRARY_TOTALS,
	MONTHLY_LISTENING_HOURS,
	PODCASTS,
	TIME_SAVED_SECONDS,
} from "./-data";
import {
	audioThroughRatio,
	artworkUrl,
	buildWaterfall,
	formatCount,
	formatDayMonth,
	formatDaysHours,
	formatFullDate,
	formatHours,
	formatHoursMinutes,
	formatMonthYear,
	formatMonthYearLong,
	getMonthlyInsights,
	getYearAverages,
	inclusiveDays,
	sharePercent,
	summarizeTopShows,
} from "./-insights";

/**
 * Editorial figures for /podcasts: time saved waterfall, top-shows artwork
 * areas, monthly chart and methods. Every figure comes from -insights.ts
 * derivations over -data.ts; this file only lays them out.
 */

const BREAKOUT_CLASS_NAME = "mx-4 mt-20 max-w-4xl sm:mx-auto sm:w-full sm:px-4 lg:px-0";
const BREAKOUT_STYLE = { gridColumn: "1 / -1" };

export function TimeSavedSection() {
	const rows = buildWaterfall(LIFETIME_LISTENED_SECONDS, TIME_SAVED_SECONDS);
	const audioRow = rows[rows.length - 1];
	const segmentRows = rows.slice(0, -1);
	return (
		<section className={BREAKOUT_CLASS_NAME} style={BREAKOUT_STYLE}>
			<h2 className="font-serif text-4xl font-bold">What faster playback saved</h2>
			<ul className="mt-8 grid gap-5">
				{segmentRows.map((row) => (
					<li
						key={row.key}
						className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-4 sm:grid-cols-[13.5rem_minmax(0,1fr)_5rem] sm:items-center"
					>
						<span className="text-foreground/80">{row.label}</span>
						<span className="justify-self-end text-right tabular-nums sm:col-start-3 sm:row-start-1">
							{formatDaysHours(row.seconds)}
						</span>
						<div className="col-span-2 mt-2 sm:col-span-1 sm:col-start-2 sm:row-start-1 sm:mt-0">
							<div className="relative h-6 sm:h-7">
								<div
									className={
										row.key === "listened"
											? "absolute inset-y-0 bg-primary"
											: "absolute inset-y-0 bg-foreground/25"
									}
									style={{
										left: `${row.startPercent}%`,
										width: `${Math.min(100 - row.startPercent, Math.max(row.widthPercent, 1.5))}%`,
									}}
								/>
							</div>
						</div>
					</li>
				))}
			</ul>
			{audioRow ? (
				<div className="mt-6 grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-4 sm:grid-cols-[13.5rem_minmax(0,1fr)_5rem] sm:items-center">
					<span className="font-medium">{audioRow.label}</span>
					<span className="justify-self-end text-right tabular-nums sm:col-start-3 sm:row-start-1">
						≈{formatDaysHours(audioRow.seconds)}
					</span>
					<div className="col-span-2 mt-2 sm:col-span-1 sm:col-start-2 sm:row-start-1 sm:mt-0">
						<div className="h-7 border border-foreground/40 sm:h-8" />
					</div>
				</div>
			) : null}
			<p className="mt-5 max-w-[62ch] text-foreground/70">
				About {audioThroughRatio(LIFETIME_LISTENED_SECONDS, TIME_SAVED_SECONDS).toFixed(1)} seconds
				of audio for every second spent (approximate). Saved by skipping combines skipping and
				auto-skipping.
			</p>
		</section>
	);
}

export function TopShowsSection() {
	const summary = summarizeTopShows(PODCASTS, LIBRARY_TOTALS);
	const topShow = summary.topShows[0];
	const topShowShortName = topShow ? (topShow.title.split(" - ")[0] ?? topShow.title) : "";
	const topShowShare = topShow
		? Math.round(sharePercent(topShow.progressHours, LIBRARY_TOTALS.progressHours))
		: 0;
	return (
		<section className={BREAKOUT_CLASS_NAME} style={BREAKOUT_STYLE}>
			<h2 className="font-serif text-4xl font-bold">Where the hours went</h2>
			<p className="mt-3 font-serif text-3xl font-bold text-balance">
				{topShowShortName} alone is {topShowShare}% of it.
			</p>
			<p className="mt-3 max-w-[62ch] text-foreground/70">
				Each square&apos;s area is proportional to its hours of audio. &ldquo;It&rdquo; is{" "}
				{formatCount(Math.round(LIBRARY_TOTALS.progressHours))} hours of audio with playback
				progress across {LIBRARY_TOTALS.podcastsWithProgress} shows.
			</p>
			<div className="mt-8 grid items-start gap-10 lg:grid-cols-[minmax(0,520px)_minmax(0,1fr)]">
				<div className="flex w-full max-w-[520px] items-end gap-1 sm:gap-2">
					{summary.topShows.map((record) => (
						<div
							key={record.uuid}
							className="aspect-square min-w-0"
							style={{ flex: `${Math.sqrt(record.progressHours)} 1 0` }}
						>
							<img
								src={artworkUrl(record.uuid)}
								alt=""
								width={200}
								height={200}
								loading="eager"
								decoding="async"
								className="h-full w-full rounded-global object-cover"
							/>
						</div>
					))}
					<div
						className="flex aspect-square min-w-0 items-center justify-center border border-foreground/30 bg-foreground/5 p-1 text-center"
						style={{ flex: `${Math.sqrt(summary.restHours)} 1 0` }}
					>
						<span className="text-sm text-foreground/75">{summary.restShowCount} other shows</span>
					</div>
				</div>
				<ol>
					{summary.topShows.map((record) => (
						<li
							key={record.uuid}
							className="flex items-baseline justify-between gap-4 border-b border-foreground/15 py-2.5"
						>
							<span className="min-w-0 font-medium">{record.title}</span>
							<span className="flex shrink-0 items-baseline gap-4 tabular-nums">
								<span>{formatHours(record.progressHours)}</span>
								<span className="w-14 text-right text-foreground/70">
									{sharePercent(record.progressHours, LIBRARY_TOTALS.progressHours).toFixed(1)}%
								</span>
							</span>
						</li>
					))}
					<li className="flex items-baseline justify-between gap-4 border-b border-foreground/15 py-2.5">
						<span className="min-w-0 text-foreground/80">{summary.restShowCount} other shows</span>
						<span className="flex shrink-0 items-baseline gap-4 tabular-nums">
							<span>{formatHours(summary.restHours)}</span>
							<span className="w-14 text-right text-foreground/70">
								{summary.restSharePercent.toFixed(1)}%
							</span>
						</span>
					</li>
				</ol>
			</div>
			<div className="mt-10 flex flex-wrap gap-x-12 gap-y-4">
				<p className="flex items-baseline gap-2 text-foreground/70">
					<span className="font-serif text-3xl font-bold text-foreground tabular-nums">
						{formatCount(LIBRARY_TOTALS.progressEpisodes)}
					</span>
					<span>episodes with progress</span>
				</p>
				<p className="flex items-baseline gap-2 text-foreground/70">
					<span className="font-serif text-3xl font-bold text-foreground tabular-nums">
						{PODCASTS.length}
					</span>
					<span>shows featured here of {LIBRARY_TOTALS.podcasts} in the library</span>
				</p>
			</div>
		</section>
	);
}

const MONTHLY_AXIS_MAX_HOURS = 40;
const MONTHLY_TICKS = [30, 20, 10, 0] as const;

export function MonthlySection() {
	const insights = getMonthlyInsights(MONTHLY_LISTENING_HOURS);
	const yearAverages = getYearAverages(MONTHLY_LISTENING_HOURS);
	const average2025 = yearAverages[0];
	const average2026 = yearAverages[1];
	const peakIndex = MONTHLY_LISTENING_HOURS.findIndex(
		(entry) => entry.month === insights.peak.month,
	);
	const zeroIndex = MONTHLY_LISTENING_HOURS.findIndex((entry) => entry.hours === 0);
	const zeroEntry = zeroIndex >= 0 ? MONTHLY_LISTENING_HOURS[zeroIndex] : undefined;
	const firstZeroMonth = insights.zeroMonths[0];
	const first2026Index = MONTHLY_LISTENING_HOURS.findIndex((entry) =>
		entry.month.startsWith("2026-"),
	);
	const totalMonths = MONTHLY_LISTENING_HOURS.length;
	const partialEntry = MONTHLY_LISTENING_HOURS.at(-1);
	const centerPercent = (index: number) => ((index + 0.5) / totalMonths) * 100;
	const heightPercent = (hours: number) => (hours / MONTHLY_AXIS_MAX_HOURS) * 100;
	return (
		<section className={BREAKOUT_CLASS_NAME} style={BREAKOUT_STYLE}>
			<h2 className="font-serif text-4xl font-bold">Month by month</h2>
			<figure className="mt-8">
				<div className="flex gap-3" aria-hidden="true">
					<div className="relative h-[208px] w-8 shrink-0 sm:h-[220px]">
						{MONTHLY_TICKS.map((tick) => (
							<span
								key={tick}
								className="absolute right-0 font-mono text-xs text-foreground/60 tabular-nums"
								style={{
									bottom: `${heightPercent(tick)}%`,
									transform: "translateY(50%)",
								}}
							>
								{tick}
								{tick === 0 ? "" : "h"}
							</span>
						))}
					</div>
					<div className="min-w-0 flex-1">
						<div className="relative h-[208px] sm:h-[220px]">
							{MONTHLY_TICKS.map((tick) => (
								<div
									key={tick}
									className={
										tick === 0
											? "absolute right-0 left-0 border-t border-foreground/30"
											: "absolute right-0 left-0 border-t border-foreground/10"
									}
									style={{ bottom: `${heightPercent(tick)}%` }}
								/>
							))}
							{average2025 && first2026Index > 0 ? (
								<div
									className="absolute border-t border-dashed border-foreground/50"
									style={{
										left: 0,
										width: `${(first2026Index / totalMonths) * 100}%`,
										bottom: `${heightPercent(average2025.hours)}%`,
									}}
								/>
							) : null}
							{average2026 && first2026Index > 0 ? (
								<div
									className="absolute border-t border-dashed border-foreground/50"
									style={{
										left: `${(first2026Index / totalMonths) * 100}%`,
										width: `${((totalMonths - 1 - first2026Index) / totalMonths) * 100}%`,
										bottom: `${heightPercent(average2026.hours)}%`,
									}}
								/>
							) : null}
							<div className="absolute inset-0 flex items-end gap-[2px]">
								{MONTHLY_LISTENING_HOURS.map((entry, index) => (
									<div
										key={entry.month}
										className={
											index === totalMonths - 1
												? "min-w-0 flex-1 border border-primary bg-foreground/5"
												: "min-w-0 flex-1 rounded-t-[4px] bg-primary/80"
										}
										style={
											index === totalMonths - 1
												? {
														height: `${heightPercent(entry.hours)}%`,
														borderRadius: "4px 4px 0 0",
													}
												: { height: `${heightPercent(entry.hours)}%` }
										}
									/>
								))}
							</div>
							{peakIndex >= 0 ? (
								<span
									className="absolute hidden -translate-x-1/2 text-sm font-medium whitespace-nowrap tabular-nums sm:block"
									style={{
										left: `${centerPercent(peakIndex)}%`,
										bottom: `calc(${heightPercent(insights.peak.hours)}% + 8px)`,
									}}
								>
									{Math.round(insights.peak.hours)}h, {formatMonthYear(insights.peak.month)}
								</span>
							) : null}
							{partialEntry ? (
								<span
									className="absolute hidden text-sm whitespace-nowrap tabular-nums sm:block"
									style={{
										right: 0,
										bottom: `calc(${heightPercent(partialEntry.hours)}% + 8px)`,
									}}
								>
									to {formatDayMonth(HEATMAP_SUMMARY.to)}
								</span>
							) : null}
							{zeroEntry && zeroIndex >= 0 ? (
								<span
									className="absolute hidden -translate-x-1/2 rounded-global bg-background px-1.5 py-0.5 text-sm whitespace-nowrap sm:block"
									style={{
										left: `${centerPercent(zeroIndex)}%`,
										bottom: 8,
									}}
								>
									Nothing in {formatMonthYearLong(zeroEntry.month)}
								</span>
							) : null}
							{average2025 ? (
								<span
									className="absolute hidden bg-background px-1 py-0.5 text-xs whitespace-nowrap tabular-nums sm:block"
									style={{
										left: 0,
										bottom: `calc(${heightPercent(average2025.hours)}% + 6px)`,
									}}
								>
									2025 average {average2025.hours.toFixed(1)}h
								</span>
							) : null}
							{average2026 && first2026Index > 0 ? (
								<span
									className="absolute hidden bg-background px-1 py-0.5 text-xs whitespace-nowrap tabular-nums sm:block"
									style={{
										left: `calc(${(first2026Index / totalMonths) * 100}% + 6px)`,
										bottom: `calc(${heightPercent(average2026.hours)}% + 6px)`,
									}}
								>
									2026 Jan–Nov average {average2026.hours.toFixed(1)}h
								</span>
							) : null}
						</div>
						<div className="relative mt-2 h-6 text-sm text-foreground/70">
							<span
								className="absolute -translate-x-1/2"
								style={{ left: `${(first2026Index / totalMonths / 2) * 100}%` }}
							>
								2025
							</span>
							<span
								className="absolute -translate-x-1/2"
								style={{
									left: `${((first2026Index + totalMonths) / totalMonths / 2) * 100}%`,
								}}
							>
								2026
							</span>
						</div>
					</div>
				</div>
				<ul className="mt-4 grid gap-2 text-sm text-foreground/75 sm:hidden">
					<li className="flex items-center gap-2">
						<span className="h-3 w-3 shrink-0 bg-primary/80" />
						<span>
							Peak {Math.round(insights.peak.hours)}h, {formatMonthYear(insights.peak.month)}
						</span>
					</li>
					{zeroEntry ? (
						<li className="flex items-center gap-2">
							<span className="h-px w-3 shrink-0 bg-foreground/40" />
							<span>Nothing in {formatMonthYearLong(zeroEntry.month)}</span>
						</li>
					) : null}
					{partialEntry ? (
						<li className="flex items-center gap-2">
							<span className="h-3 w-3 shrink-0 border border-primary bg-foreground/5" />
							<span>
								{formatMonthYear(partialEntry.month)} {formatHours(partialEntry.hours)}, to{" "}
								{formatDayMonth(HEATMAP_SUMMARY.to)}
							</span>
						</li>
					) : null}
					{yearAverages.map((average) => (
						<li key={average.label} className="flex items-center gap-2">
							<span className="w-3 shrink-0 border-t border-dashed border-foreground/60" />
							<span className="tabular-nums">
								{average.label}: {average.hours.toFixed(1)}h per month
							</span>
						</li>
					))}
				</ul>
				<figcaption className="mt-4 max-w-[70ch] text-foreground/70">
					Monthly listening averaged {insights.average2025.toFixed(1)}h per month in 2025
					{firstZeroMonth ? `, with nothing in ${formatMonthYearLong(firstZeroMonth.month)}` : ""}.
					In 2026 the average rose to {insights.average2026JanToNov.toFixed(1)}h per month from
					January to November, peaking at {formatHours(insights.peak.hours)} in{" "}
					{formatMonthYear(insights.peak.month)}. Listened on {HEATMAP_SUMMARY.activeDays} of{" "}
					{inclusiveDays(HEATMAP_SUMMARY.from, HEATMAP_SUMMARY.to)} days (
					{formatDayMonth(HEATMAP_SUMMARY.from)} {HEATMAP_SUMMARY.from.slice(0, 4)} –{" "}
					{formatDayMonth(HEATMAP_SUMMARY.to)} {HEATMAP_SUMMARY.to.slice(0, 4)}). Biggest day{" "}
					{formatDayMonth(HEATMAP_SUMMARY.topDay.date)} {HEATMAP_SUMMARY.topDay.date.slice(0, 4)},{" "}
					{formatHoursMinutes(HEATMAP_SUMMARY.topDay.seconds)}.
				</figcaption>
			</figure>
			<details className="mt-5">
				<summary className="cursor-pointer text-foreground/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary focus-visible:outline-dashed">
					Show monthly hours as a table
				</summary>
				<div className="mt-4 overflow-x-auto">
					<table className="w-full border-collapse text-left text-sm tabular-nums">
						<thead>
							<tr className="border-b border-foreground/20">
								<th scope="col" className="py-2 pr-4 font-medium">
									Month
								</th>
								<th scope="col" className="py-2 pr-4 font-medium">
									Hours listened
								</th>
							</tr>
						</thead>
						<tbody>
							{MONTHLY_LISTENING_HOURS.map((entry) => (
								<tr key={entry.month} className="border-b border-foreground/10">
									<th scope="row" className="py-1.5 pr-4 font-normal">
										{formatMonthYear(entry.month)}
									</th>
									<td className="py-1.5 pr-4">{entry.hours.toFixed(1)}h</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>
			</details>
		</section>
	);
}

export function MethodsSection({ snapshotDate }: { snapshotDate: string }) {
	return (
		<section className="mt-20">
			<h2 className="font-serif text-4xl font-bold">How this ranking works</h2>
			<dl className="mt-6">
				<div className="grid gap-1 border-t border-foreground/15 py-4 sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-6">
					<dt className="font-medium">Tiers</dt>
					<dd className="grid gap-1 text-foreground/75">
						<span>In rotation: subscribed, with 25 or more episodes played.</span>
						<span>Also subscribed: subscribed, with 2 to 24 episodes played.</span>
						<span>
							No longer subscribed: not subscribed now, with 13 or more episodes played or a starred
							episode.
						</span>
						<span>Subscribed, barely started: subscribed, with at most one episode played.</span>
					</dd>
				</div>
				<div className="grid gap-1 border-t border-foreground/15 py-4 sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-6">
					<dt className="font-medium">Order</dt>
					<dd className="text-foreground/75">
						Episodes with playback progress, highest first, within each tier.
					</dd>
				</div>
				<div className="grid gap-1 border-t border-foreground/15 py-4 sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-6">
					<dt className="font-medium">Hours of audio</dt>
					<dd className="text-foreground/75">
						Position reached in each episode, capped at its length. It counts audio heard, not
						wall-clock time.
					</dd>
				</div>
				<div className="grid gap-1 border-t border-foreground/15 py-4 sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-6">
					<dt className="font-medium">Lifetime and monthly figures</dt>
					<dd className="text-foreground/75">
						Wall-clock time from Pocket Casts stats. The monthly chart covers the period shown in
						its caption.
					</dd>
				</div>
				<div className="grid gap-1 border-t border-foreground/15 py-4 sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-6">
					<dt className="font-medium">Source</dt>
					<dd className="text-foreground/75">
						iOS library export and starred list. Snapshot taken {formatFullDate(snapshotDate)}.
					</dd>
				</div>
				<div className="grid gap-1 border-t border-foreground/15 py-4 sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-6">
					<dt className="font-medium">Coverage</dt>
					<dd className="text-foreground/75">
						History before the library on this device may be missing.
					</dd>
				</div>
				<div className="grid gap-1 border-t border-foreground/15 py-4 sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-6">
					<dt className="font-medium">Artwork</dt>
					<dd className="text-foreground/75">Artwork via Pocket Casts.</dd>
				</div>
			</dl>
		</section>
	);
}
