import { type PodcastRecord } from "./-data";

/** Author credit after a show title, left out when the title already names them. */
export function getByline({ title, author }: Pick<PodcastRecord, "title" | "author">) {
	return title.includes(author) ? "" : ` by ${author}`;
}
