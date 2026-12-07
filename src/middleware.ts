import { defineMiddleware } from "astro:middleware";

import { legacyRedirect } from "./utils/legacy-redirects";

/**
 * Send www.<domain> to the bare domain, redirect old WordPress addresses
 * that have no page any more, and keep
 * the *.workers.dev hostnames (the default Worker URL and per-version
 * preview URLs) out of search results, so only the custom domain is indexed.
 *
 * Covers everything Astro and EmDash render (pages, RSS, search, media
 * served from R2). Static build assets are served by Cloudflare without
 * running the Worker, so they don't get the header; crawlers don't index
 * them as pages anyway.
 */
function isWorkersDevHost(hostname: string): boolean {
	return hostname === "workers.dev" || hostname.endsWith(".workers.dev");
}

export const onRequest = defineMiddleware(async (context, next) => {
	// One address per page: www.kalonafrika.org/... -> kalonafrika.org/...
	if (context.url.hostname.startsWith("www.")) {
		const target = new URL(context.url);
		target.hostname = target.hostname.slice("www.".length);
		return context.redirect(target.toString(), 301);
	}

	// Old WordPress shop, category and feed addresses (see legacy-redirects.ts).
	const legacy = legacyRedirect(context.url.pathname);
	const response = legacy ? context.redirect(legacy, 301) : await next();
	if (!isWorkersDevHost(context.url.hostname)) return response;

	try {
		response.headers.set("X-Robots-Tag", "noindex");
		return response;
	} catch {
		// Some responses (e.g. Response.redirect()) have immutable headers.
		const copy = new Response(response.body, response);
		copy.headers.set("X-Robots-Tag", "noindex");
		return copy;
	}
});
