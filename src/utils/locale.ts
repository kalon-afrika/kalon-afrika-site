const DATE_FORMATS_KEY = Symbol.for("emdash:template-blog:date-formats");
const g = globalThis as Record<symbol, unknown>;
// eslint-disable-next-line typescript/no-unsafe-type-assertion -- globalThis singleton pattern
const dateFormats = (g[DATE_FORMATS_KEY] ??= new Map()) as Map<string, Intl.DateTimeFormat>;

/**
 * Formats a date for a BCP 47 locale tag such as "en-GB" or "nl-BE" (see
 * `localeTag()` in src/i18n/locales.ts).
 */
export function formatDate(date: Date, month: "long" | "short", tag: string): string {
	if (Number.isNaN(date.getTime())) return "Invalid Date";
	const key = `${tag}:${month}`;
	let format = dateFormats.get(key);
	if (!format) {
		format = new Intl.DateTimeFormat(tag, { year: "numeric", month, day: "numeric" });
		dateFormats.set(key, format);
	}
	return format.format(date);
}
