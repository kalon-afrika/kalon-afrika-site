/**
 * The site's sitemap: every published page, event and blog post at its
 * real (nested) URL, with the other language as an hreflang alternate.
 *
 * EmDash's own sitemap builds URLs from the collections' flat URL
 * patterns (/pages/<slug>, /events/<slug>), which redirect or 404 on this
 * site, so src/pages/sitemap.xml.ts replaces it with this one.
 */
import { getEmDashCollection } from "emdash";

import { DEFAULT_LOCALE, LOCALE_KEYS, type Locale } from "../i18n/locales";
import { entryLocale, entrySlug } from "./entry-url";
import { itemPath, type ListingKind } from "./listings";
import { getPageIndex } from "./page-paths";

export interface SitemapUrl {
	/** Root-relative path, e.g. "/en/about-us/our-story/". */
	path: string;
	locale: Locale;
	lastmod: Date | null;
	/** Shared by an entry and its translations; links them as alternates. */
	group: string | null;
}

interface EntryLike {
	id: string;
	data: unknown;
	seo?: { noIndex?: boolean } | null;
}

interface SystemData {
	id: string;
	updatedAt?: Date | string | null;
	translationGroup?: string | null;
	seo?: { noIndex?: boolean } | null;
}

/** Collection holding the entries listed under each listing page. */
const LISTED: Record<ListingKind, string> = { events: "events", blog: "posts" };

const MAX_ENTRIES = 500;

function system(entry: EntryLike): SystemData {
	return entry.data as SystemData;
}

function isNoIndex(entry: EntryLike): boolean {
	return Boolean(entry.seo?.noIndex ?? system(entry).seo?.noIndex);
}

function toDate(value: Date | string | null | undefined): Date | null {
	if (!value) return null;
	const date = value instanceof Date ? value : new Date(value);
	return Number.isNaN(date.getTime()) ? null : date;
}

async function published(collection: string, locale: Locale): Promise<EntryLike[]> {
	const { entries, error } = await getEmDashCollection(collection, { locale, limit: MAX_ENTRIES } as never);
	if (error) throw error;
	return (entries as EntryLike[]).filter((entry) => entryLocale(entry) === locale && !isNoIndex(entry));
}

function toUrl(entry: EntryLike, path: string, locale: Locale): SitemapUrl {
	const data = system(entry);
	return { path, locale, lastmod: toDate(data.updatedAt), group: data.translationGroup ?? null };
}

async function pageUrls(locale: Locale): Promise<SitemapUrl[]> {
	const [entries, index] = await Promise.all([published("pages", locale), getPageIndex(locale)]);
	const urls: SitemapUrl[] = [];
	for (const entry of entries) {
		const path = index.pathOf(system(entry).id);
		if (path) urls.push(toUrl(entry, path, locale));
	}
	return urls;
}

async function itemUrls(kind: ListingKind, locale: Locale): Promise<SitemapUrl[]> {
	const entries = await published(LISTED[kind], locale);
	return Promise.all(
		entries.map(async (entry) => toUrl(entry, await itemPath(kind, entrySlug(entry), locale), locale)),
	);
}

/** All URLs for the sitemap, pages first, then events, then blog posts. */
export async function sitemapUrls(): Promise<SitemapUrl[]> {
	const lists = await Promise.all(
		LOCALE_KEYS.flatMap((locale) => [pageUrls(locale), itemUrls("events", locale), itemUrls("blog", locale)]),
	);
	// Keep each path once (two entries can't share a URL, but be safe).
	const seen = new Set<string>();
	return lists.flat().filter((url) => !seen.has(url.path) && seen.add(url.path));
}

function escapeXml(value: string): string {
	return value
		.replace(/&/g, "&amp;")
		.replace(/</g, "&lt;")
		.replace(/>/g, "&gt;")
		.replace(/"/g, "&quot;")
		.replace(/'/g, "&apos;");
}

/** The sitemap document for `origin` (e.g. "https://kalonafrika.org"). */
export function renderSitemap(urls: SitemapUrl[], origin: string): string {
	const byGroup = new Map<string, SitemapUrl[]>();
	for (const url of urls) {
		if (!url.group) continue;
		const list = byGroup.get(url.group);
		if (list) list.push(url);
		else byGroup.set(url.group, [url]);
	}

	const lines = [
		'<?xml version="1.0" encoding="UTF-8"?>',
		'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
	];
	for (const url of urls) {
		lines.push("  <url>", `    <loc>${escapeXml(origin + url.path)}</loc>`);
		if (url.lastmod) lines.push(`    <lastmod>${url.lastmod.toISOString()}</lastmod>`);
		const siblings = url.group ? (byGroup.get(url.group) ?? []) : [];
		if (siblings.length > 1) {
			for (const sib of siblings) {
				lines.push(
					`    <xhtml:link rel="alternate" hreflang="${sib.locale}" href="${escapeXml(origin + sib.path)}" />`,
				);
			}
			const fallback = siblings.find((sib) => sib.locale === DEFAULT_LOCALE) ?? siblings[0];
			if (fallback) {
				lines.push(
					`    <xhtml:link rel="alternate" hreflang="x-default" href="${escapeXml(origin + fallback.path)}" />`,
				);
			}
		}
		lines.push("  </url>");
	}
	lines.push("</urlset>");
	return lines.join("\n");
}
