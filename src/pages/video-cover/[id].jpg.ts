/**
 * YouTube thumbnail, served from our own domain: /video-cover/<id>.jpg.
 *
 * The Worker fetches the picture from YouTube's image server and passes it
 * on, so visitors see the real video cover without their browser
 * contacting Google before they click play (see YouTube.astro and the
 * privacy policy). Cached at the edge and in the browser.
 */
import type { APIRoute } from "astro";

const VALID_ID = /^[A-Za-z0-9_-]{6,20}$/;
const ONE_WEEK = 60 * 60 * 24 * 7;

async function fetchThumb(id: string, name: string): Promise<Response | null> {
	try {
		const res = await fetch(`https://i.ytimg.com/vi/${id}/${name}.jpg`, {
			// Cloudflare-only fetch option: keep YouTube's answer in the edge cache.
			cf: { cacheEverything: true, cacheTtl: ONE_WEEK },
		} as RequestInit);
		return res.ok ? res : null;
	} catch {
		return null;
	}
}

export const GET: APIRoute = async ({ params }) => {
	const id = params.id ?? "";
	if (!VALID_ID.test(id)) return new Response("Not found", { status: 404 });

	// Largest first; not every video has a maxres thumbnail.
	const res = (await fetchThumb(id, "maxresdefault")) ?? (await fetchThumb(id, "hqdefault"));
	if (!res) return new Response("Not found", { status: 404 });

	return new Response(res.body, {
		headers: {
			"content-type": "image/jpeg",
			"cache-control": `public, max-age=${ONE_WEEK}`,
		},
	});
};
