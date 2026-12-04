/**
 * Turn a link typed in the CMS into one this site serves. Content was
 * imported from WordPress, so links often point at the old site or at
 * the blog template's flat page URLs:
 *
 * - "/pages/<slug>" (also with /en or /nl) -> the page's nested URL;
 * - "https://kalonafrika.org/..." -> the same path on this site;
 * - "#" or empty -> null (no link);
 * - anything else is kept as entered.
 */
import type { Locale } from "../i18n/locales";
import { pagePathBySlug } from "./page-paths";

/** Hosts of the old site whose links are rewritten to this site. */
const OLD_SITE_HOSTS = new Set(["kalonafrika.org", "www.kalonafrika.org"]);
const PAGE_URL = /^\/(?:(?:en|nl)\/)?pages\/([^/?#]+)\/?$/;

export async function resolveHref(
	url: string | null | undefined,
	locale: Locale,
): Promise<string | null> {
	const value = url?.trim();
	if (!value || value === "#") return null;
	const page = PAGE_URL.exec(value);
	if (page) return (await pagePathBySlug(locale, decodeURIComponent(page[1]))) ?? value;
	try {
		const parsed = new URL(value);
		if (OLD_SITE_HOSTS.has(parsed.hostname)) {
			const path = parsed.pathname.endsWith("/") ? parsed.pathname : `${parsed.pathname}/`;
			return `${path}${parsed.search}${parsed.hash}`;
		}
		return parsed.protocol === "http:" || parsed.protocol === "https:" || parsed.protocol === "mailto:" || parsed.protocol === "tel:"
			? value
			: null;
	} catch {
		// Relative URL: keep as entered, but only site-relative paths.
		return value.startsWith("/") && !value.startsWith("//") ? value : null;
	}
}
