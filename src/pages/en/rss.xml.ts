// Blog-template RSS feed (removed): redirect to the News page.
import type { APIRoute } from "astro";

import { newsPath } from "../../utils/listings";

export const GET: APIRoute = async ({ redirect }) => redirect(await newsPath("en"), 301);
