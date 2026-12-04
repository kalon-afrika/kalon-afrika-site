/**
 * Nested page URLs, as on the old WordPress site: a page's URL is its
 * locale prefix, then the slugs of its ancestors (the "Parent page"
 * reference field), then its own slug, with a trailing slash:
 *
 *   our-story (parent: about-us)  ->  /en/about-us/our-story/
 *   ons-verhaal (parent: over-ons) -> /nl/over-ons/ons-verhaal/
 *
 * The page called "home" maps to the locale's home page ("/" or "/nl/").
 *
 * Parent links live outside the content rows (EmDash keys them by
 * translation group), and collection queries don't return them, so the
 * index reads each page once with its `parent` reference. The result is
 * cached per locale for a short while; a slug that isn't in the cached
 * index triggers one fresh rebuild before a route gives up on it.
 */
import { getEmDashCollection, getEmDashEntry, getTranslations } from "emdash";

import { homePath, LOCALES, toLocale, type Locale } from "../i18n/locales";

/** Slug of the CMS page that is rendered as the locale's home page. */
export const HOME_SLUG = "home";

/** Deepest parent chain followed, to stop on accidental cycles. */
const MAX_DEPTH = 6;
/** How long a built index is reused, in milliseconds. */
const TTL_MS = 60_000;

export interface PageNode {
	/** Database ID (entry.data.id). */
	id: string;
	slug: string;
	title: string;
	locale: Locale;
	/** Database ID of the parent page in the same locale, if any. */
	parentId: string | null;
}

export interface PageIndex {
	locale: Locale;
	byId: Map<string, PageNode>;
	bySlug: Map<string, PageNode>;
	/** Public URL of a page, or null when it isn't in this locale's index. */
	pathOf(id: string): string | null;
}

interface PageData {
	id: string;
	slug?: string | null;
	title?: string | null;
	locale?: string | null;
}

const CACHE_KEY = Symbol.for("kalon:page-index");
const g = globalThis as Record<symbol, unknown>;
// eslint-disable-next-line typescript/no-unsafe-type-assertion -- globalThis singleton pattern
const cache = (g[CACHE_KEY] ??= new Map()) as Map<
	Locale,
	{ expires: number; index: Promise<PageIndex> }
>;

/** The page's own ID in `locale`, following its translations if needed. */
async function inLocale(page: PageData, locale: Locale): Promise<string | null> {
	if (toLocale(page.locale) === locale) return page.id;
	const { translations } = await getTranslations("pages", page.id);
	const match = translations.find(
		(item) => item.status === "published" && toLocale(item.locale) === locale,
	);
	return match?.id ?? null;
}

async function buildIndex(locale: Locale): Promise<PageIndex> {
	const { entries, error } = await getEmDashCollection("pages", { locale, limit: 500 });
	if (error) throw error;

	const nodes = await Promise.all(
		entries.map(async (entry): Promise<PageNode | null> => {
			const data = entry.data as unknown as PageData;
			if (!data.slug || toLocale(data.locale) !== locale) return null;
			const { entry: full } = await getEmDashEntry("pages", data.id, {
				references: { parent: true },
			} as never);
			const refs = (full as { references?: Record<string, { entries: { data: unknown }[] }> } | null)
				?.references;
			const parent = refs?.parent?.entries[0]?.data as PageData | undefined;
			return {
				id: data.id,
				slug: data.slug,
				title: data.title ?? data.slug,
				locale,
				parentId: parent ? await inLocale(parent, locale) : null,
			};
		}),
	);

	const byId = new Map<string, PageNode>();
	const bySlug = new Map<string, PageNode>();
	for (const node of nodes) {
		if (!node) continue;
		byId.set(node.id, node);
		bySlug.set(node.slug, node);
	}

	const paths = new Map<string, string | null>();
	function pathOf(id: string): string | null {
		if (paths.has(id)) return paths.get(id) ?? null;
		const node = byId.get(id);
		if (!node) return null;
		if (node.slug === HOME_SLUG && !node.parentId) {
			paths.set(id, homePath(locale));
			return homePath(locale);
		}
		const segments: string[] = [];
		const seen = new Set<string>();
		let current: PageNode | undefined = node;
		while (current && segments.length < MAX_DEPTH && !seen.has(current.id)) {
			seen.add(current.id);
			segments.unshift(current.slug);
			current = current.parentId ? byId.get(current.parentId) : undefined;
		}
		const path = `${LOCALES[locale].prefix}/${segments.join("/")}/`;
		paths.set(id, path);
		return path;
	}

	return { locale, byId, bySlug, pathOf };
}

/**
 * The page index for a locale. Pass `fresh` to rebuild it now, for example
 * when a requested slug is missing from the cached copy.
 */
export function getPageIndex(locale: Locale, options: { fresh?: boolean } = {}): Promise<PageIndex> {
	const now = Date.now();
	const hit = cache.get(locale);
	if (hit && !options.fresh && hit.expires > now) return hit.index;
	const index = buildIndex(locale);
	cache.set(locale, { expires: now + TTL_MS, index });
	// Don't keep a failed build around.
	index.catch(() => cache.delete(locale));
	return index;
}

/** Public URL of the page with this slug in `locale`, or null. */
export async function pagePathBySlug(locale: Locale, slug: string): Promise<string | null> {
	let index = await getPageIndex(locale);
	let node = index.bySlug.get(slug);
	if (!node) {
		index = await getPageIndex(locale, { fresh: true });
		node = index.bySlug.get(slug);
	}
	return node ? index.pathOf(node.id) : null;
}

/** Public URL of a page by database ID in its own locale, or null. */
export async function pagePathById(locale: Locale, id: string): Promise<string | null> {
	const index = await getPageIndex(locale);
	return index.pathOf(id);
}
