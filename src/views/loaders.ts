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
	LOCALE_KEYS,
	localizePath,
	toLocale,
	type Locale,
} from "../i18n/locales";
import { entryLocale, entryPath } from "../utils/entry-url";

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
