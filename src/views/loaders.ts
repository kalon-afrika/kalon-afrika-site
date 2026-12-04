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
	getTaxonomyTerms,
	getTranslations,
	getTaxonomyTermsWithCacheHint,
	type ContentEntry,
	type InferCollectionData,
	type TaxonomyTerm,
} from "emdash";

import {
	getLocale,
	homePath,
	LOCALE_KEYS,
	localizePath,
	toLocale,
	type Locale,
} from "../i18n/locales";
import { entryLocale, entryPath } from "../utils/entry-url";
import { getPageIndex, HOME_SLUG, type PageIndex, type PageNode } from "../utils/page-paths";

export type Alternates = Partial<Record<Locale, string>>;

type EntryCollection = "posts" | "pages";

type EntryLoad<C extends EntryCollection> =
	| { entry: ContentEntry<InferCollectionData<C>>; redirect?: undefined }
	| { entry: null; redirect: string }
	| { entry: null; redirect?: undefined };

function notFound(Astro: AstroGlobal): { entry: null } {
	Astro.response.status = 404;
	return { entry: null };
}

/**
 * Where to send a reader who reached `entry` (written in another locale)
 * from a `locale` URL: its published translation in that locale if there
 * is one, otherwise the entry's own URL.
 */
async function redirectFor(
	collection: EntryCollection,
	entry: { id: string; data: { id: string } },
	locale: Locale,
): Promise<string> {
	const { translations } = await getTranslations(collection, entry.data.id);
	const translation = translations.find(
		(item) => item.status === "published" && toLocale(item.locale) === locale,
	);
	return translation
		? localizePath(`/${collection}/${translation.slug ?? translation.id}`, locale)
		: entryPath(collection, entry);
}

/**
 * Load the post or page for `Astro.params.slug` in the request's locale.
 *
 * A slug can resolve to an entry in another locale: EmDash falls back to
 * the default locale when an entry has no translation, and a slug may only
 * exist in another language (an English slug on a Dutch URL, say). Rather
 * than show one language under another's URL, both cases redirect: to the
 * entry's translation in the requested locale when it has one, otherwise to
 * the entry's own URL.
 */
export async function loadEntry<C extends EntryCollection>(
	Astro: AstroGlobal,
	collection: C,
): Promise<EntryLoad<C>> {
	const locale = getLocale(Astro);
	const slug = decodeSlug(Astro.params.slug);
	if (!slug) return notFound(Astro);

	const { entry, error, cacheHint } = await getEmDashEntry(collection, slug, { locale });
	if (error) throw error;
	if (Astro.cache?.enabled) Astro.cache.set(cacheHint);

	if (entry) {
		if (entryLocale(entry) === locale) return { entry };
		return { entry: null, redirect: await redirectFor(collection, entry, locale) };
	}

	for (const other of LOCALE_KEYS) {
		if (other === locale) continue;
		const result = await getEmDashEntry(collection, slug, { locale: other });
		if (result.error) throw result.error;
		if (result.entry && entryLocale(result.entry) === other) {
			return { entry: null, redirect: await redirectFor(collection, result.entry, locale) };
		}
	}

	return notFound(Astro);
}

export type Taxonomy = "category" | "tag";

type TermLoad =
	| { term: TaxonomyTerm; alternates: Alternates }
	| { term: null; alternates?: undefined };

/**
 * Load the category or tag for `Astro.params.slug` in the request's locale,
 * plus the URL of the same term in every locale it is translated into.
 */
export async function loadTerm(Astro: AstroGlobal, taxonomy: Taxonomy): Promise<TermLoad> {
	const locale = getLocale(Astro);
	const slug = decodeSlug(Astro.params.slug);
	const termsResult = await getTaxonomyTermsWithCacheHint(taxonomy, {
		includeCounts: false,
		locale,
	});
	if (Astro.cache?.enabled) Astro.cache.set(termsResult.cacheHint);

	const term = slug ? termsResult.data.find((item) => item.slug === slug) : undefined;
	if (!term) {
		Astro.response.status = 404;
		return { term: null };
	}

	const group = term.translationGroup ?? term.id;
	const alternates: Alternates = {
		[locale]: localizePath(`/${taxonomy}/${term.slug}`, locale),
	};
	await Promise.all(
		LOCALE_KEYS.filter((other) => other !== locale).map(async (other) => {
			const terms = await getTaxonomyTerms(taxonomy, { includeCounts: false, locale: other });
			const match = terms.find(
				(item) =>
					(item.translationGroup ?? item.id) === group && toLocale(item.locale) === other,
			);
			if (match) alternates[other] = localizePath(`/${taxonomy}/${match.slug}`, other);
		}),
	);

	return { term, alternates };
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
