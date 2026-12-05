/**
 * Breadcrumbs down to a CMS page, for entries shown under it (an event
 * under the Events page, a post under the Blog page): the header-menu
 * trail to that page when it is in the menu, else its parent chain.
 */
import type { Crumb } from "../components/TitleBand.astro";
import type { Locale } from "../i18n/locales";
import { getHeaderMenu, menuTrail } from "./header-menu";
import { getPageIndex } from "./page-paths";

export async function crumbsTo(path: string, locale: Locale): Promise<Crumb[]> {
	const [menu, index] = await Promise.all([getHeaderMenu(locale), getPageIndex(locale)]);
	const trail = menuTrail(menu.items, path);
	if (trail.length) {
		const crumbs: Crumb[] = trail.map((item) => ({ label: item.label, href: item.href }));
		// The listing page itself is always a link here.
		crumbs[crumbs.length - 1] = { ...crumbs[crumbs.length - 1], href: path };
		return crumbs;
	}
	const node = [...index.byId.values()].find((item) => index.pathOf(item.id) === path);
	const crumbs: Crumb[] = [];
	const seen = new Set<string>();
	let current = node;
	while (current && !seen.has(current.id)) {
		seen.add(current.id);
		crumbs.unshift({ label: current.title, href: index.pathOf(current.id) });
		current = current.parentId ? index.byId.get(current.parentId) : undefined;
	}
	return crumbs;
}
