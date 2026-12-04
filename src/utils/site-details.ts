/**
 * The "Site details" entry for a locale: the foundation's contact details,
 * links, bank account and giving levels, edited in the CMS (one entry per
 * language; most fields are shared between the two). The footer, Donate
 * and Contact pages read them from here, so nothing is typed twice.
 */
import { getEmDashCollection } from "emdash";

import type { Locale } from "../i18n/locales";

export interface MediaValue {
	id?: string;
	src?: string;
	alt?: string | null;
	width?: number;
	height?: number;
	[key: string]: unknown;
}

export interface GivingLevel {
	amount: string;
	description: string;
}

export interface SiteDetails {
	company_number?: string | null;
	belgium_address?: string | null;
	belgium_phone?: string | null;
	belgium_email?: string | null;
	uganda_address?: string | null;
	uganda_phone?: string | null;
	uganda_email?: string | null;
	whatsapp_url?: string | null;
	facebook_url?: string | null;
	youtube_url?: string | null;
	account_number?: string | null;
	payment_reference?: string | null;
	giving_levels?: GivingLevel[] | null;
	tax_notice?: string | null;
	cf_analytics_token?: string | null;
	ga_measurement_id?: string | null;
	logo_dark_bg?: MediaValue | null;
	logo_light_bg?: MediaValue | null;
}

/** Site details in `locale`, or an empty object when none is published. */
export async function getSiteDetails(locale: Locale): Promise<SiteDetails> {
	const { entries, error } = await getEmDashCollection("site_details" as never, { locale, limit: 1 });
	if (error) throw error;
	return (entries[0]?.data ?? {}) as SiteDetails;
}

/** Split a multi-line address field into lines. */
export function lines(value: string | null | undefined): string[] {
	return (value ?? "")
		.split("\n")
		.map((line) => line.trim())
		.filter(Boolean);
}

/** "tel:" link for a phone number as typed ("+32 477 92 36 03"). */
export function telHref(phone: string): string {
	return `tel:${phone.replace(/[^\d+]/g, "")}`;
}
