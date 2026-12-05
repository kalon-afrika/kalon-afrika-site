/**
 * Events: their own collection ("events"), one entry per language, linked
 * as translations. Dates are stored by the CMS date picker; they are shown
 * and compared in Belgian time, wherever the visitor or the server is.
 *
 * An event counts as upcoming until its end, or, without an end date,
 * until the end of its start day (Belgian time).
 */
import { getEmDashCollection } from "emdash";

import { localeTag, type Locale } from "../i18n/locales";
import { entryLocale } from "./entry-url";
import type { MediaValue } from "./site-details";

export const TIME_ZONE = "Europe/Brussels";

export interface EventData {
	id: string;
	slug?: string | null;
	locale?: string | null;
	title?: string | null;
	start_date?: string | null;
	end_date?: string | null;
	location?: string | null;
	featured_image?: MediaValue | null;
	excerpt?: string | null;
	content?: unknown[] | null;
	button_label?: string | null;
	button_url?: string | null;
}

export interface EventItem {
	data: EventData;
	slug: string;
	start: Date;
	end: Date | null;
	/** When the event stops counting as upcoming. */
	endsAt: Date;
}

/** Offset of Belgian time from UTC at `date`, in milliseconds. */
function zoneOffset(date: Date): number {
	const parts = new Intl.DateTimeFormat("en-GB", {
		timeZone: TIME_ZONE,
		hourCycle: "h23",
		year: "numeric",
		month: "2-digit",
		day: "2-digit",
		hour: "2-digit",
		minute: "2-digit",
		second: "2-digit",
	}).formatToParts(date);
	const get = (type: string) => Number(parts.find((p) => p.type === type)?.value);
	const asUtc = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"), get("second"));
	return asUtc - Math.floor(date.getTime() / 1000) * 1000;
}

/** A date-time with no zone ("2026-03-29T12:00") read as Belgian time. */
function fromLocal(y: number, mo: number, d: number, h = 0, mi = 0): Date {
	const guess = Date.UTC(y, mo - 1, d, h, mi);
	const first = guess - zoneOffset(new Date(guess));
	// Second pass settles the hour around a daylight-saving change.
	return new Date(guess - zoneOffset(new Date(first)));
}

const LOCAL_DATE_TIME = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::\d{2}(?:\.\d+)?)?)?$/;

/** Parse a CMS date-time. Values without a zone are Belgian time. */
export function parseWhen(value: string | null | undefined): Date | null {
	if (!value) return null;
	const local = LOCAL_DATE_TIME.exec(value.trim());
	if (local) {
		const [, y, mo, d, h, mi] = local;
		return fromLocal(Number(y), Number(mo), Number(d), Number(h ?? 0), Number(mi ?? 0));
	}
	const date = new Date(value);
	return Number.isNaN(date.getTime()) ? null : date;
}

/** Calendar day of `date` in Belgian time, as [year, month, day]. */
function localDay(date: Date): [number, number, number] {
	const parts = new Intl.DateTimeFormat("en-CA", {
		timeZone: TIME_ZONE,
		year: "numeric",
		month: "2-digit",
		day: "2-digit",
	}).format(date);
	const [y, m, d] = parts.split("-").map(Number);
	return [y, m, d];
}

function toItem(data: EventData): EventItem | null {
	const start = parseWhen(data.start_date);
	if (!start) return null;
	const end = parseWhen(data.end_date);
	const [y, m, d] = localDay(start);
	const endOfStartDay = fromLocal(y, m, d + 1);
	return {
		data,
		slug: data.slug ?? data.id,
		start,
		end: end && end > start ? end : null,
		endsAt: end && end > start ? end : endOfStartDay,
	};
}

/** All published events in `locale`, oldest first. */
export async function getEvents(locale: Locale): Promise<EventItem[]> {
	const { entries, error } = await getEmDashCollection("events" as never, { locale, limit: 500 });
	if (error) throw error;
	return entries
		.filter((entry) => entryLocale(entry) === locale)
		.map((entry) => toItem(entry.data as unknown as EventData))
		.filter((item): item is EventItem => item !== null)
		.sort((a, b) => a.start.getTime() - b.start.getTime());
}

/** Upcoming events (soonest first) and past events (most recent first). */
export async function getEventSplit(
	locale: Locale,
	now = new Date(),
): Promise<{ upcoming: EventItem[]; past: EventItem[] }> {
	const events = await getEvents(locale);
	return {
		upcoming: events.filter((event) => event.endsAt > now),
		past: events.filter((event) => event.endsAt <= now).reverse(),
	};
}

/** The next event that hasn't ended yet, or null. */
export async function getNextEvent(locale: Locale, now = new Date()): Promise<EventItem | null> {
	return (await getEventSplit(locale, now)).upcoming[0] ?? null;
}

export function eventItem(data: EventData): EventItem | null {
	return toItem(data);
}

function hasTime(date: Date): boolean {
	return new Intl.DateTimeFormat("en-GB", { timeZone: TIME_ZONE, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(date) !== "00:00";
}

/**
 * Human date line in the page's language and Belgian time:
 *   "Sunday 29 March 2026, 12:00"
 *   "Saturday 14 September 2024, 17:00–22:00"
 *   "9 August 2024, 14:00 – 10 August 2024, 18:00"
 */
export function formatEventWhen(event: EventItem, locale: Locale, options: { weekday?: boolean } = {}): string {
	const tag = localeTag(locale);
	const day = new Intl.DateTimeFormat(tag, {
		timeZone: TIME_ZONE,
		weekday: options.weekday === false ? undefined : "long",
		day: "numeric",
		month: "long",
		year: "numeric",
	});
	const shortDay = new Intl.DateTimeFormat(tag, { timeZone: TIME_ZONE, day: "numeric", month: "long", year: "numeric" });
	const time = new Intl.DateTimeFormat(tag, { timeZone: TIME_ZONE, hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
	const { start, end } = event;
	const startTime = hasTime(start) ? time.format(start) : "";
	if (!end) return startTime ? `${day.format(start)}, ${startTime}` : day.format(start);
	const sameDay = localDay(start).join() === localDay(end).join();
	const endTime = hasTime(end) ? time.format(end) : "";
	if (sameDay) {
		return startTime ? `${day.format(start)}, ${startTime}${endTime ? `–${endTime}` : ""}` : day.format(start);
	}
	const from = startTime ? `${shortDay.format(start)}, ${startTime}` : shortDay.format(start);
	const to = endTime ? `${shortDay.format(end)}, ${endTime}` : shortDay.format(end);
	return `${from} – ${to}`;
}

/** Short date for lists: "29 March 2026" or "9–10 August 2024". */
export function formatEventDay(event: EventItem, locale: Locale): string {
	const tag = localeTag(locale);
	const full = new Intl.DateTimeFormat(tag, { timeZone: TIME_ZONE, day: "numeric", month: "long", year: "numeric" });
	if (!event.end || localDay(event.start).join() === localDay(event.end).join()) return full.format(event.start);
	return full.formatRange(event.start, event.end);
}
