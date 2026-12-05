/** Blog posts (the "posts" collection), newest first, in one language. */
import { getEmDashCollection } from "emdash";

import type { Locale } from "../i18n/locales";
import { entryLocale } from "./entry-url";
import type { MediaValue } from "./site-details";

export interface PostData {
	id: string;
	slug?: string | null;
	title?: string | null;
	excerpt?: string | null;
	featured_image?: MediaValue | null;
	publishedAt?: string | Date | null;
}

export async function getLatestPosts(locale: Locale, limit: number): Promise<PostData[]> {
	const { entries, error } = await getEmDashCollection("posts", {
		locale,
		limit: Math.max(1, Math.min(limit, 100)),
		orderBy: { published_at: "desc" },
	} as never);
	if (error) throw error;
	return entries.filter((entry) => entryLocale(entry) === locale).map((entry) => entry.data as unknown as PostData);
}
