import { PODCASTS, type PodcastListeningRecord, type PodcastTier } from "./-data";
import {
	artworkUrl,
	averageMinutesPerEpisode,
	barWidthPercent,
	formatCount,
	formatHours,
	formatMinutes,
	formatMonthYear,
	getLedgerScales,
	pocketCastsUrl,
	type LedgerScales,
} from "./-insights";

/**
 * Show ledger for /podcasts. Rows are lists separated by thin rules, each
 * measure sharing one scale across all tiers; titles link out to Pocket
 * Casts. Figures come from -insights.ts over the -data.ts snapshot.
 */

const BREAKOUT_CLASS_NAME = "mx-4 mt-20 max-w-4xl sm:mx-auto sm:w-full sm:px-4 lg:px-0";
const BREAKOUT_STYLE = { gridColumn: "1 / -1" };

const LINK_CLASS_NAME =
	"hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary focus-visible:outline-dashed";

const TIER_ORDER: { id: PodcastTier; heading: string; caption: string }[] = [
	{
		id: "core",
		heading: "In rotation",
		caption: "Subscribed, with 25 or more episodes played.",
	},
	{
		id: "listened",
		heading: "Also subscribed",
		caption: "Subscribed, with episodes played.",
	},
	{
		id: "allTime",
		heading: "No longer subscribed",
		caption: "Not subscribed now.",
	},
	{
		id: "dormant",
		heading: "Subscribed, barely started",
		caption: "Subscribed, with at most one episode played.",
	},
];

function MeasureBar({
	label,
	shortLabel,
	value,
	max,
	numeral,
	large,
}: {
	label: string;
	shortLabel: string;
	value: number;
	max: number;
	numeral: string;
	large: boolean;
}) {
	return (
		<div className="min-w-0">
			<p className="text-xs text-foreground/60 lg:hidden">{shortLabel}</p>
			<div className="mt-1 flex items-center gap-2 lg:mt-0">
				<div
					aria-hidden="true"
					className={`min-w-0 flex-1 bg-foreground/10 ${large ? "h-3.5 lg:h-4" : "h-2"}`}
				>
					<div className="h-full bg-primary" style={{ width: `${barWidthPercent(value, max)}%` }} />
				</div>
				<span
					className={
						large
							? "w-[4.5rem] shrink-0 text-right text-base tabular-nums lg:text-lg"
							: "w-[4.5rem] shrink-0 text-right text-sm tabular-nums"
					}
				>
					<span className="sr-only">{label}: </span>
					{numeral}
				</span>
			</div>
		</div>
	);
}

function LedgerRow({
	record,
	scales,
	large,
	showLastPlayed,
}: {
	record: PodcastListeningRecord;
	scales: LedgerScales;
	large: boolean;
	showLastPlayed: boolean;
}) {
	return (
		<li
			className={
				large
					? "grid grid-cols-[4rem_minmax(0,1fr)] items-start gap-4 border-t border-foreground/15 py-7 lg:grid-cols-[7rem_minmax(0,15rem)_repeat(3,minmax(0,1fr))] lg:items-center lg:gap-5"
					: "grid grid-cols-[3rem_minmax(0,1fr)] items-start gap-4 border-t border-foreground/15 py-5 lg:grid-cols-[3rem_minmax(0,15rem)_repeat(3,minmax(0,1fr))] lg:items-center lg:gap-5"
			}
		>
			<img
				src={artworkUrl(record.uuid)}
				alt=""
				width={large ? 112 : 48}
				height={large ? 112 : 48}
				loading="lazy"
				decoding="async"
				className={
					large
						? "h-16 w-16 rounded-global object-cover lg:h-28 lg:w-28"
						: "h-12 w-12 rounded-global object-cover"
				}
			/>
			<div className="min-w-0">
				<a
					href={pocketCastsUrl(record.uuid)}
					target="_blank"
					rel="noopener noreferrer"
					className={
						large
							? `${LINK_CLASS_NAME} block truncate font-serif text-2xl leading-snug font-bold lg:text-3xl`
							: `${LINK_CLASS_NAME} block truncate font-serif text-lg leading-snug font-bold`
					}
				>
					{record.title}
				</a>
				{record.author ? (
					<p className="mt-0.5 truncate text-sm text-foreground/60">{record.author}</p>
				) : null}
				{record.starredEpisodes > 0 ? (
					<p className="mt-1 text-sm text-foreground/75">★ {record.starredEpisodes} starred</p>
				) : null}
				{showLastPlayed && record.lastPlayed ? (
					<p className="mt-1 text-sm text-foreground/60">
						last played {formatMonthYear(record.lastPlayed)}
					</p>
				) : null}
			</div>
			<div className="col-span-2 grid gap-3 lg:contents">
				<MeasureBar
					label="Episodes played"
					shortLabel="Episodes"
					value={record.progressEpisodes}
					max={scales.maxEpisodes}
					numeral={formatCount(record.progressEpisodes)}
					large={large}
				/>
				<MeasureBar
					label="Hours of audio"
					shortLabel="Hours"
					value={record.progressHours}
					max={scales.maxHours}
					numeral={formatHours(record.progressHours)}
					large={large}
				/>
				<MeasureBar
					label="Avg minutes per played episode"
					shortLabel="Avg minutes"
					value={averageMinutesPerEpisode(record)}
					max={scales.maxAverageMinutes}
					numeral={formatMinutes(averageMinutesPerEpisode(record))}
					large={large}
				/>
			</div>
		</li>
	);
}

function DormantStrip({ records }: { records: PodcastListeningRecord[] }) {
	return (
		<ul className="mt-6 flex flex-wrap gap-x-8 gap-y-5">
			{records.map((record) => (
				<li key={record.uuid} className="flex max-w-72 min-w-0 items-center gap-3">
					<img
						src={artworkUrl(record.uuid)}
						alt=""
						width={40}
						height={40}
						loading="lazy"
						decoding="async"
						className="h-10 w-10 shrink-0 rounded-global object-cover"
					/>
					<div className="min-w-0">
						<a
							href={pocketCastsUrl(record.uuid)}
							target="_blank"
							rel="noopener noreferrer"
							className={`${LINK_CLASS_NAME} font-medium`}
						>
							{record.title}
						</a>
						<p className="text-sm text-foreground/70">
							{record.progressEpisodes === 0
								? "not played yet"
								: `${record.progressEpisodes} episode${record.progressEpisodes === 1 ? "" : "s"}`}
						</p>
						{record.subscribedSince ? (
							<p className="text-xs text-foreground/60">
								subscribed since {formatMonthYear(record.subscribedSince)}
							</p>
						) : null}
					</div>
				</li>
			))}
		</ul>
	);
}

export function LedgerSection() {
	const scales = getLedgerScales(PODCASTS.filter((record) => record.tier !== "dormant"));
	return (
		<section className={BREAKOUT_CLASS_NAME} style={BREAKOUT_STYLE}>
			{TIER_ORDER.map((tier) => {
				const records = PODCASTS.filter((record) => record.tier === tier.id);
				if (records.length === 0) {
					return null;
				}
				const large = tier.id === "core";
				return (
					<div key={tier.id} className="mt-16 first:mt-0">
						<h2 className="font-serif text-4xl font-bold">{tier.heading}</h2>
						<p className="mt-1 text-foreground/70">{tier.caption}</p>
						{tier.id === "dormant" ? (
							<DormantStrip records={records} />
						) : (
							<>
								<div
									aria-hidden="true"
									className={
										large
											? "mt-6 hidden gap-5 text-sm text-foreground/60 lg:grid lg:grid-cols-[7rem_minmax(0,15rem)_repeat(3,minmax(0,1fr))]"
											: "mt-6 hidden gap-5 text-sm text-foreground/60 lg:grid lg:grid-cols-[3rem_minmax(0,15rem)_repeat(3,minmax(0,1fr))]"
									}
								>
									<span />
									<span />
									<span>Episodes played</span>
									<span>Hours of audio</span>
									<span>Avg minutes per played episode</span>
								</div>
								<ul className="mt-2 lg:mt-1">
									{records.map((record) => (
										<LedgerRow
											key={record.uuid}
											record={record}
											scales={scales}
											large={large}
											showLastPlayed={tier.id === "allTime"}
										/>
									))}
								</ul>
							</>
						)}
					</div>
				);
			})}
		</section>
	);
}
