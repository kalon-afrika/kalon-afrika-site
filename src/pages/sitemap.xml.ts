/**
 * /sitemap.xml: every published page, event and blog post at its real
 * URL (see src/utils/sitemap.ts). Having this file stops EmDash from
 * injecting its own sitemap, whose flat URLs redirect or 404 here.
 * robots.txt (from EmDash) already points crawlers at this address.
 */
import type { APIRoute } from "astro";

import { renderSitemap, sitemapUrls } from "../utils/sitemap";

export const prerender = false;

export const GET: APIRoute = async ({ url }) => {
	try {
		const body = renderSitemap(await sitemapUrls(), url.origin);
		return new Response(body, {
			headers: {
				"Content-Type": "application/xml; charset=utf-8",
				"Cache-Control": "public, max-age=3600",
			},
		});
	} catch {
		return new Response("<!-- Sitemap unavailable -->", {
			status: 500,
			headers: { "Content-Type": "application/xml; charset=utf-8" },
		});
	}
};
