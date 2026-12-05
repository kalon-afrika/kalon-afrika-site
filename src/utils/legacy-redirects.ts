/**
 * Old WordPress addresses that have no page on the new site: the
 * WooCommerce shop, WordPress category archives and feeds. Each returns
 * the page a visitor should land on (301), or null for any other path.
 *
 * Targets are the canonical addresses from the URL table in AGENTS.md;
 * nested page routes would redirect anything else anyway.
 */
type Lang = "en" | "nl";

const TARGET: Record<"donate" | "news" | "events" | "blog", Record<Lang, string>> = {
	donate: { en: "/en/donate/", nl: "/nl/doneer/" },
	news: { en: "/en/news/", nl: "/nl/nieuws/" },
	events: { en: "/en/news/events/", nl: "/nl/nieuws/evenementen/" },
	blog: { en: "/en/news/blog/", nl: "/nl/nieuws/blog/" },
};

/** WooCommerce pages, in English and Dutch. */
const SHOP =
	/^\/(?:(?:en|nl)\/)?(?:shop|winkel|cart|winkelwagen|checkout|afrekenen|my-account|mijn-account|product|product-category|product-tag|productcategorie)(?:\/.*)?$/i;
/** WordPress category archives, e.g. /category/en/news/events/. */
const CATEGORY = /^\/(?:(?:en|nl)\/)?category(?:\/.*)?$/i;
/** WordPress feeds. */
const FEED = /^\/(?:(?:en|nl)\/)?(?:comments\/)?feed(?:\/.*)?$/i;

export function legacyRedirect(pathname: string): string | null {
	const lang: Lang = /^\/nl(?:\/|$)/i.test(pathname) || /\/nl\//i.test(pathname) ? "nl" : "en";
	if (SHOP.test(pathname)) return TARGET.donate[lang];
	if (FEED.test(pathname)) return TARGET.news[lang];
	if (CATEGORY.test(pathname)) {
		if (/\/(?:events|evenementen)(?:\/|$)/i.test(pathname)) return TARGET.events[lang];
		if (/\/blog(?:-nl)?(?:\/|$)/i.test(pathname)) return TARGET.blog[lang];
		return TARGET.news[lang];
	}
	return null;
}
