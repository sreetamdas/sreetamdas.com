import { HiOutlineCalendar, HiOutlineNewspaper } from "react-icons/hi";

import { LinkTo } from "@/lib/components/Anchor";
import { MDXContent } from "@/lib/components/MDX";
import { type ButtondownAPIEmailsResponse } from "@/lib/domains/Buttondown";
import { StatsCounter } from "@/lib/domains/PageInteraction/StatsCounter";

export const BUTTONDOWN_EMAIL_STATS_URL_PREFIX = "https://buttondown.email/emails/analytics";

type NewsletterEmailDefaultFields = ButtondownAPIEmailsResponse["results"][number];

type EmailPreviewProps = Pick<NewsletterEmailDefaultFields, "body" | "slug" | "subject"> & {
	id: NewsletterEmailDefaultFields["id"];
	secondary_id: NewsletterEmailDefaultFields["secondary_id"];
	publish_date: NewsletterEmailDefaultFields["publish_date"];
};

type NewsletterEmailPreviewProps = {
	email: EmailPreviewProps;
	isAdminUser?: boolean;
};
const NewsletterEmailPreview = ({ email, isAdminUser = false }: NewsletterEmailPreviewProps) => (
	<article className="grid gap-3">
		<h2 className="p-0 font-serif text-2xl font-bold text-primary">
			<LinkTo href={`/newsletter/$slug`} params={{ slug: email.slug }}>
				{email.subject}
			</LinkTo>
		</h2>

		<div className="mask-[linear-gradient(to_bottom,black_50%,transparent_100%)]">
			<MDXContent source={email.body} />
		</div>
		<div className="flex flex-wrap items-center justify-between gap-3 pt-2.5">
			<LinkTo
				href={`/newsletter/$slug`}
				params={{ slug: email.slug }}
				aria-label={`Read issue #${email.secondary_id}: ${email.subject}`}
			>
				Read issue #{email.secondary_id} →
			</LinkTo>
			<span className="flex items-center justify-end gap-5">
				<span className="flex gap-1.5 text-base">
					<HiOutlineNewspaper aria-hidden="true" className="text-2xl" /> #{email.secondary_id}
				</span>
				<span className="flex gap-1.5 text-base">
					<HiOutlineCalendar aria-hidden="true" className="text-2xl" />{" "}
					<time dateTime={email.publish_date}>
						{new Date(email.publish_date).toLocaleDateString("en-US", {
							year: "numeric",
							month: "long",
							day: "numeric",
						})}
					</time>
				</span>
				{isAdminUser && (
					<a
						className="link-base"
						href={`${BUTTONDOWN_EMAIL_STATS_URL_PREFIX}/${email.id}`}
						target="_blank"
					>
						Stats
					</a>
				)}
			</span>
		</div>
	</article>
);

type NewsletterEmailsPreviewsProps = {
	emails: Array<NewsletterEmailPreviewProps["email"]>;
	// TODO add adminUser for newsletter stats' link
	// isAdminUser: NewsletterEmailPreviewProps["isAdminUser"];
};
export const NewsletterEmailsPreviews = ({ emails }: NewsletterEmailsPreviewsProps) => (
	<section className="grid gap-20">
		{emails.map((email) => (
			<NewsletterEmailPreview key={email.id} email={email} />
		))}
	</section>
);

type NewsletterEmailDetailProps = {
	email: ButtondownAPIEmailsResponse["results"][number] & {
		body: string;
	};
};
export const NewsletterEmailDetail = ({ email }: NewsletterEmailDetailProps) => {
	const { body } = email;

	return (
		<section>
			<article className="mx-auto w-full max-w-[65ch] min-w-0">
				<p className="pt-10">
					<LinkTo href="/newsletter">← Back to /newsletter</LinkTo>
				</p>
				<h1 className="pt-6 font-serif text-5xl leading-tight font-bold text-balance md:text-6xl">
					{email.subject}
				</h1>
				<div className="mt-5 mb-12 flex flex-wrap justify-end gap-5">
					<span className="flex items-center gap-1.5 text-base">
						<HiOutlineNewspaper aria-hidden="true" className="text-2xl" /> #{email.secondary_id}
					</span>
					<span className="flex items-center gap-1.5 text-base">
						<HiOutlineCalendar aria-hidden="true" className="text-2xl" />{" "}
						<time dateTime={email.publish_date}>
							{new Date(email.publish_date).toLocaleDateString("en-US", {
								year: "numeric",
								month: "long",
								day: "numeric",
							})}
						</time>
					</span>
				</div>

				<MDXContent source={body} />
				<p className="pt-12">
					<LinkTo href="/newsletter">← All issues</LinkTo>
				</p>
			</article>
			<StatsCounter slug={`/newsletter/${email.slug}`} />
		</section>
	);
};
