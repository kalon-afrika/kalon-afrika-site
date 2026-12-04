/**
 * The header menu, read from the CMS and turned into links this site
 * serves. The menus were imported from WordPress, so the code handles
 * what that left behind instead of relying on the data being tidy:
 *
 * - page items arrive as /pages/<slug>; they get the page's nested URL;
 * - links to the old site (https://kalonafrika.org/...) become
 *   site-relative paths, which the page routes resolve;
 * - "#" items are dropdown labels without a page of their own;
 * - "#pll_switcher" (Polylang's switcher) marks where the language link
 *   goes;
 * - an item with the CSS class "menu-button" is the orange Donate button.
 */
import { getMenu } from "emdash";

import type { Locale } from "../i18n/locales";
import { resolveHref } from "./links";

/** CMS menu name per locale (both were imported from WordPress). */
const MENU_NAMES: Record<Locale, string> = {
	en: "english-menu-header",
	nl: "nederlands-menu-header",
};

const LANGUAGE_SLOT = "#pll_switcher";
const BUTTON_CLASS = "menu-button";

export interface NavItem {
	id: string;
	label: string;
	/** Null for a dropdown label without a page. */
	href: string | null;
	target?: string;
	isButton: boolean;
	children: NavItem[];
}

export interface HeaderMenu {
	items: NavItem[];
	/** The menu has a "#pll_switcher" item: show the language link. */
	hasLanguageSlot: boolean;
}

interface RawItem {
	id: string;
	label: string;
	url: string;
	target?: string;
	cssClasses?: string;
	children: RawItem[];
}

async function toNavItems(items: RawItem[], locale: Locale): Promise<NavItem[]> {
	const visible = items.filter((item) => item.url !== LANGUAGE_SLOT);
	return Promise.all(
		visible.map(async (item) => ({
			id: item.id,
			label: item.label,
			href: await resolveHref(item.url, locale),
			target: item.target,
			isButton: (item.cssClasses ?? "").split(/\s+/).includes(BUTTON_CLASS),
			children: await toNavItems(item.children ?? [], locale),
		})),
	);
}

export async function getHeaderMenu(locale: Locale): Promise<HeaderMenu> {
	// The Dutch menu was imported with locale "en"; ask for each menu in the
	// locale it is stored in and fall back to the other.
	const menu =
		(await getMenu(MENU_NAMES[locale], { locale })) ??
		(await getMenu(MENU_NAMES[locale], { locale: "en" }));
	const raw = (menu?.items ?? []) as RawItem[];
	return {
		items: await toNavItems(raw, locale),
		hasLanguageSlot: raw.some((item) => item.url === LANGUAGE_SLOT),
	};
}

/** Is `href` the current page ("page") or one of its ancestors ("true")? */
export function currentState(href: string | null, pathname: string): "page" | "true" | undefined {
	if (!href || !href.startsWith("/")) return undefined;
	const norm = (p: string) => (p.endsWith("/") ? p : `${p}/`);
	const target = norm(href.split(/[?#]/)[0]);
	const here = norm(pathname);
	if (target === here) return "page";
	if (target !== "/" && target !== "/nl/" && here.startsWith(target)) return "true";
	return undefined;
}

/** Does this item or any descendant match the current page? */
export function containsCurrent(item: NavItem, pathname: string): boolean {
	return (
		currentState(item.href, pathname) !== undefined ||
		item.children.some((child) => containsCurrent(child, pathname))
	);
}

/**
 * The chain of menu items leading to the current page (top-level item
 * first, the current page's own item last), or [] when the page is not in
 * the menu. Inner pages use it for breadcrumbs and the section side menu,
 * so both follow the menu's order and its dropdown labels.
 */
export function menuTrail(items: NavItem[], pathname: string): NavItem[] {
	for (const item of items) {
		if (currentState(item.href, pathname) === "page") return [item];
		const below = menuTrail(item.children, pathname);
		if (below.length) return [item, ...below];
	}
	return [];
}
