/**
 * The CMS pages that list events and blog posts, and the URLs of the
 * entries under them, as on the old WordPress site:
 *
 *   /en/news/events/<event>/    /nl/nieuws/evenementen/<event>/
 *   /en/news/blog/<post>/       /nl/nieuws/blog/<post>/
 *
 * The listing pages are found by slug (below); their place in the URL
 * follows their Parent page, like any other page. Renaming one of these
 * slugs in the CMS means changing it here too.
 */
import { LOCALES, type Locale } from "../i18n/locales";
import { pagePathBySlug } from "./page-paths";

export type ListingKind = "events" | "blog";

export const LISTING_SLUGS: Record<ListingKind, Record<Locale, string>> = {
	events: { en: "events", nl: "evenementen" },
	blog: { en: "blog", nl: "blog" },
};

/** Slugs of the News page, where the removed template pages redirect. */
export const NEWS_SLUGS: Record<Locale, string> = { en: "news", nl: "nieuws" };

/** Used when the page is missing from the CMS: the old WordPress addresses. */
const FALLBACK: Record<ListingKind | "news", Record<Locale, string>> = {
	events: { en: "/en/news/events/", nl: "/nl/nieuws/evenementen/" },
	blog: { en: "/en/news/blog/", nl: "/nl/nieuws/blog/" },
	news: { en: "/en/news/", nl: "/nl/nieuws/" },
};

/** URL of the Events or Blog page in `locale`, with a trailing slash. */
export async function listingPath(kind: ListingKind, locale: Locale): Promise<string> {
	return (await pagePathBySlug(locale, LISTING_SLUGS[kind][locale])) ?? FALLBACK[kind][locale];
}

/** URL of the News page in `locale`. */
export async function newsPath(locale: Locale): Promise<string> {
	return (await pagePathBySlug(locale, NEWS_SLUGS[locale])) ?? FALLBACK.news[locale] ?? LOCALES[locale].home;
}

/** URL of an event or blog post with this slug, in its locale. */
export async function itemPath(kind: ListingKind, slug: string, locale: Locale): Promise<string> {
	return `${await listingPath(kind, locale)}${encodeURIComponent(slug)}/`;
}
