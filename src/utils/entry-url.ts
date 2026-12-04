import { localizePath, toLocale, type Locale } from "../i18n/locales";

interface EntryLike {
	id: string;
	data: unknown;
}

/** The site locale a content row was written in. */
export function entryLocale(entry: EntryLike): Locale {
	const { locale } = entry.data as { locale?: string | null };
	return toLocale(locale);
}

/**
 * The entry's URL slug. With i18n on, `entry.id` of a non-default-locale
 * entry carries a locale prefix ("nl/waterproject"), so read the slug
 * from the data instead.
 */
export function entrySlug(entry: EntryLike): string {
	const { slug } = entry.data as { slug?: string | null };
	return slug || entry.id;
}

/** URL of a post or page in its own locale, e.g. /nl/posts/waterproject. */
export function entryPath(collection: "posts" | "pages", entry: EntryLike): string {
	return localizePath(`/${collection}/${entrySlug(entry)}`, entryLocale(entry));
}
