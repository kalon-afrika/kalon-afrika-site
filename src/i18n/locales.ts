/**
 * Site locales. Keep in step with `i18n` in astro.config.mjs: the keys are
 * the locale `path`s, and `tag` is the first of each locale's `codes`.
 *
 * Both locales are prefixed, as on the old WordPress site (/en/about-us/,
 * /nl/over-ons/), except the English home page, which stays at `/`.
 * astro.config.mjs uses `routing: "manual"` for this: Astro's prefixing
 * strategies would 404 the EmDash admin.
 */
export const LOCALES = {
	en: { tag: "en-GB", prefix: "/en", home: "/", label: "English", short: "EN" },
	nl: { tag: "nl-BE", prefix: "/nl", home: "/nl/", label: "Nederlands", short: "NL" },
} as const;

export type Locale = keyof typeof LOCALES;

export const DEFAULT_LOCALE: Locale = "en";

export const LOCALE_KEYS = Object.keys(LOCALES) as Locale[];

const LOCALE_PREFIX = new RegExp(
	`^(?:${Object.values(LOCALES)
		.map((l) => l.prefix)
		.filter(Boolean)
		.join("|")})(?=/|$)`,
);

/**
 * Map any locale spelling to a site locale: an Astro code from
 * `Astro.currentLocale` ("nl-BE"), a content locale ("nl"), or a stored
 * WordPress code in any casing ("nl_be"). Unknown values give the default.
 */
export function toLocale(value: string | null | undefined): Locale {
	const base = value?.toLowerCase().split(/[-_]/)[0];
	return base && base in LOCALES ? (base as Locale) : DEFAULT_LOCALE;
}

/** The locale of the current request, from the URL Astro matched. */
export function getLocale(astro: { currentLocale?: string | undefined }): Locale {
	return toLocale(astro.currentLocale);
}

/** BCP 47 tag for <html lang>, Intl and RSS, e.g. "nl-BE". */
export function localeTag(locale: Locale): string {
	return LOCALES[locale].tag;
}

/** Remove a locale prefix: "/nl/posts" -> "/posts", "/en/posts" -> "/posts". */
export function stripLocale(path: string): string {
	return path.replace(LOCALE_PREFIX, "") || "/";
}

/**
 * Prefix a root-relative path for a locale: ("/posts", "nl") -> "/nl/posts".
 * Paths that already carry a prefix are re-prefixed, so this also switches
 * a path from one locale to another. The home page maps to the locale's
 * home ("/" or "/nl/"). Absolute URLs pass through unchanged.
 */
export function localizePath(path: string, locale: Locale): string {
	if (!path.startsWith("/") || path.startsWith("//")) return path;
	const bare = stripLocale(path);
	if (bare === "/") return LOCALES[locale].home;
	return `${LOCALES[locale].prefix}${bare}`;
}

/** The home page of a locale: "/" for English, "/nl/" for Dutch. */
export function homePath(locale: Locale): string {
	return LOCALES[locale].home;
}
