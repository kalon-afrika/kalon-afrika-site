/**
 * EmDash's per-collection sitemaps (/sitemap-pages.xml, /sitemap-events.xml)
 * list flat URLs that redirect or 404 on this site. Having this file stops
 * EmDash from injecting them; any request for one goes to /sitemap.xml.
 */
import type { APIRoute } from "astro";

export const prerender = false;

export const GET: APIRoute = ({ redirect }) => redirect("/sitemap.xml", 301);
