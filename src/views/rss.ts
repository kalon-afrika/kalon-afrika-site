import type { APIRoute } from "astro";
import { getEmDashCollection, getSiteSettings } from "emdash";

import { getLocale, localeTag, localizePath } from "../i18n/locales";
import { entryPath } from "../utils/entry-url";
import { useTranslations } from "../i18n/ui";
import { resolveBlogSiteIdentity } from "../utils/site-identity";

/** RSS feed of the latest posts in the request's locale (/rss.xml, /nl/rss.xml). */
export const GET: APIRoute = async (context) => {
	const { site, url } = context;
	const locale = getLocale(context);
	const t = useTranslations(locale);
	const siteUrl = site ?? new URL(url.origin);
	const identity = resolveBlogSiteIdentity(await getSiteSettings());
	const { siteTitle } = identity;
	const siteTagline = t.tagline ?? identity.siteTagline;

	const { entries: posts } = await getEmDashCollection("posts", {
		orderBy: { published_at: "desc" },
		limit: 20,
		locale,
	});

	const items = posts
		.map((post) => {
			if (!post.data.publishedAt) return null;
			const pubDate = post.data.publishedAt.toUTCString();

			const postUrl = new URL(entryPath("posts", post), siteUrl).href;
			const title = escapeXml(post.data.title || t.untitled);
			const description = escapeXml(post.data.excerpt || "");

			return `    <item>
      <title>${title}</title>
      <link>${postUrl}</link>
      <guid isPermaLink="true">${postUrl}</guid>
      <pubDate>${pubDate}</pubDate>
      <description>${description}</description>
    </item>`;
		})
		.filter(Boolean)
		.join("\n");

	const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(siteTitle)}</title>
    <description>${escapeXml(siteTagline)}</description>
	<link>${new URL(localizePath("/", locale), siteUrl).href}</link>
	<atom:link href="${new URL(localizePath("/rss.xml", locale), siteUrl).href}" rel="self" type="application/rss+xml"/>
    <language>${localeTag(locale)}</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
${items}
  </channel>
</rss>`;

	return new Response(rss, {
		headers: {
			"Content-Type": "application/rss+xml; charset=utf-8",
			"Cache-Control": "public, max-age=3600",
		},
	});
};

const XML_ESCAPE_PATTERNS = [
	[/&/g, "&amp;"],
	[/</g, "&lt;"],
	[/>/g, "&gt;"],
	[/"/g, "&quot;"],
	[/'/g, "&apos;"],
] as const;

function escapeXml(str: string): string {
	let result = str;
	for (const [pattern, replacement] of XML_ESCAPE_PATTERNS) {
		result = result.replace(pattern, replacement);
	}
	return result;
}
