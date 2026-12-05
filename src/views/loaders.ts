/**
 * Route loaders shared by the English and Dutch page files.
 *
 * Only a page file can return a redirect, so the view components render and
 * these loaders decide whether there is anything to render. A loader sets
 * the 404 status itself; the page file renders <NotFound /> when it returns
 * no data.
 */
import type { AstroGlobal } from "astro";
import {
	decodeSlug,
	getEmDashEntry,
	getTranslations,
	type ContentEntry,
	type InferCollectionData,
} from "emdash";

import {
	getLocale,
	homePath,
	LOCALE_KEYS,
	localizePath,
	toLocale,
	type Locale,
} from "../i18n/locales";
import { entryLocale } from "../utils/entry-url";
import { itemPath, listingPath, type ListingKind } from "../utils/listings";
import { getPageIndex, HOME_SLUG, type PageIndex, type PageNode } from "../utils/page-paths";

export type Alternates = Partial<Record<Locale, string>>;

function notFound(Astro: AstroGlobal): { entry: null } {
	Astro.response.status = 404;
	return { entry: null };
}

/** The same root-relative path in every locale, for pages that exist in all of them. */
export function pathAlternates(path: string): Alternates {
	return Object.fromEntries(LOCALE_KEYS.map((locale) => [locale, localizePath(path, locale)]));
}

type PageLoad =
	| {
			entry: ContentEntry<InferCollectionData<"pages">>;
			alternates: Alternates;
			redirect?: undefined;
	  }
	| { entry: null; redirect: string; alternates?: undefined }
	| { entry: null; redirect?: undefined; alternates?: undefined };

async function findPage(locale: Locale, slug: string): Promise<[PageIndex, PageNode] | null> {
	let index = await getPageIndex(locale);
	let node = index.bySlug.get(slug);
	if (!node) {
		index = await getPageIndex(locale, { fresh: true });
		node = index.bySlug.get(slug);
	}
	return node ? [index, node] : null;
}

/** The page's URL in every locale it is published in. */
export async function pageAlternates(id: string, locale: Locale): Promise<Alternates> {
	const alternates: Alternates = {};
	const own = (await getPageIndex(locale)).pathOf(id);
	if (own) alternates[locale] = own;
	const { translations } = await getTranslations("pages", id);
	await Promise.all(
		translations
			.filter((item) => item.status === "published" && toLocale(item.locale) !== locale)
			.map(async (item) => {
				const other = toLocale(item.locale);
				const path = (await getPageIndex(other)).pathOf(item.id);
				if (path) alternates[other] = path;
			}),
	);
	return alternates;
}

/**
 * Load the CMS page for a nested URL such as /en/about-us/our-story/.
 *
 * The last path segment picks the page; the rest must match its parent
 * chain. Any other spelling of the address (a missing trailing slash, an
 * old flat URL, a wrong parent) redirects to the page's canonical URL. A
 * slug that only exists in the other language redirects to that page's
 * translation in this locale, or else to the page's own URL. The "home"
 * page and an empty path redirect to the locale's home page.
 */
export async function loadPageByPath(Astro: AstroGlobal): Promise<PageLoad> {
	const locale = getLocale(Astro);
	const raw = typeof Astro.params.path === "string" ? Astro.params.path : "";
	const segments = raw
		.split("/")
		.filter(Boolean)
		.map((segment) => decodeSlug(segment) ?? segment);
	const slug = segments.at(-1);
	if (!slug || slug === HOME_SLUG) return { entry: null, redirect: homePath(locale) };

	const found = await findPage(locale, slug);
	if (!found) {
		for (const other of LOCALE_KEYS) {
			if (other === locale) continue;
			const elsewhere = await findPage(other, slug);
			if (!elsewhere) continue;
			const [otherIndex, otherNode] = elsewhere;
			const alternates = await pageAlternates(otherNode.id, other);
			const target = alternates[locale] ?? otherIndex.pathOf(otherNode.id);
			if (target) return { entry: null, redirect: target };
		}
		return notFound(Astro);
	}

	const [index, node] = found;
	const canonical = index.pathOf(node.id);
	if (!canonical) return notFound(Astro);
	if (Astro.url.pathname !== canonical) return { entry: null, redirect: canonical };

	const { entry, error, cacheHint } = await getEmDashEntry("pages", node.id);
	if (error) throw error;
	if (!entry) return notFound(Astro);
	if (Astro.cache?.enabled) Astro.cache.set(cacheHint);

	return { entry, alternates: await pageAlternates(node.id, locale) };
}

/**
 * Old flat page URLs (/pages/<slug>, /nl/pages/<slug>) from the blog
 * template: the page's canonical nested URL, or null.
 */
export async function legacyPageRedirect(Astro: AstroGlobal): Promise<string | null> {
	const locale = getLocale(Astro);
	const slug = decodeSlug(Astro.params.slug);
	if (!slug) return null;
	for (const candidate of [locale, ...LOCALE_KEYS.filter((other) => other !== locale)]) {
		const found = await findPage(candidate, slug);
		if (!found) continue;
		const [index, node] = found;
		if (candidate === locale) return index.pathOf(node.id);
		const alternates = await pageAlternates(node.id, candidate);
		return alternates[locale] ?? index.pathOf(node.id);
	}
	return null;
}

const ITEM_COLLECTION: Record<ListingKind, "events" | "posts"> = { events: "events", blog: "posts" };

export type ItemLoad =
	| { kind: ListingKind; entry: ContentEntry<Record<string, unknown>>; alternates: Alternates; redirect?: undefined }
	| { kind?: undefined; entry: null; redirect: string; alternates?: undefined }
	| { kind?: undefined; entry: null; redirect?: undefined; alternates?: undefined };

/** The item's URL in every locale it is published in. */
async function itemAlternates(kind: ListingKind, id: string, locale: Locale, slug: string): Promise<Alternates> {
	const alternates: Alternates = { [locale]: await itemPath(kind, slug, locale) };
	const { translations } = await getTranslations(ITEM_COLLECTION[kind], id);
	await Promise.all(
		translations
			.filter((item) => item.status === "published" && toLocale(item.locale) !== locale)
			.map(async (item) => {
				const other = toLocale(item.locale);
				alternates[other] = await itemPath(kind, item.slug ?? item.id, other);
			}),
	);
	return alternates;
}

/**
 * An event or blog post addressed under its listing page, e.g.
 * /en/news/events/food-festival-2026/. Returns null when the URL is not
 * under the Events or Blog page, so the caller falls back to CMS pages.
 * A slug written in the other language redirects to its translation here,
 * or else to the item's own URL.
 */
export async function loadListingItem(Astro: AstroGlobal): Promise<ItemLoad | null> {
	const locale = getLocale(Astro);
	const pathname = Astro.url.pathname;
	for (const kind of ["events", "blog"] as const) {
		const base = await listingPath(kind, locale);
		if (!pathname.startsWith(base) || pathname.length <= base.length) continue;
		const rest = pathname.slice(base.length).replace(/\/$/, "");
		if (!rest || rest.includes("/")) continue;
		const slug = decodeSlug(rest) ?? rest;
		const collection = ITEM_COLLECTION[kind];

		const { entry, error, cacheHint } = await getEmDashEntry(collection as never, slug, { locale });
		if (error) throw error;
		if (entry && entryLocale(entry) === locale) {
			const canonical = await itemPath(kind, slug, locale);
			if (pathname !== canonical) return { entry: null, redirect: canonical };
			if (Astro.cache?.enabled) Astro.cache.set(cacheHint);
			const data = entry.data as { id: string };
			return {
				kind,
				entry: entry as ContentEntry<Record<string, unknown>>,
				alternates: await itemAlternates(kind, data.id, locale, slug),
			};
		}

		for (const other of LOCALE_KEYS) {
			if (other === locale) continue;
			const result = await getEmDashEntry(collection as never, slug, { locale: other });
			if (result.error) throw result.error;
			if (!result.entry || entryLocale(result.entry) !== other) continue;
			const data = result.entry.data as { id: string };
			const alternates = await itemAlternates(kind, data.id, other, slug);
			return { entry: null, redirect: alternates[locale] ?? alternates[other]! };
		}
		return notFound(Astro);
	}
	return null;
}

/**
 * Old blog-template post URLs (/posts/<slug>, /nl/posts/<slug>): the event
 * or blog post with that slug, else the Blog page.
 */
export async function legacyPostRedirect(Astro: AstroGlobal): Promise<string> {
	const locale = getLocale(Astro);
	const slug = decodeSlug(Astro.params.slug);
	if (slug) {
		for (const kind of ["events", "blog"] as const) {
			for (const candidate of [locale, ...LOCALE_KEYS.filter((other) => other !== locale)]) {
				const { entry } = await getEmDashEntry(ITEM_COLLECTION[kind] as never, slug, { locale: candidate });
				if (!entry || entryLocale(entry) !== candidate) continue;
				const data = entry.data as { id: string };
				const alternates = await itemAlternates(kind, data.id, candidate, slug);
				return alternates[locale] ?? alternates[candidate]!;
			}
		}
	}
	return listingPath("blog", locale);
}
