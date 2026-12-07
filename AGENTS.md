This is an EmDash site -- a CMS built on Astro with a full admin UI.

## Commands

```bash
pnpm dev              # Start the Astro dev server
npx emdash types      # Regenerate TypeScript types from a running site
```

The admin UI is at `http://localhost:4321/_emdash/admin`.

## Key Files

| File                     | Purpose                                                                            |
| ------------------------ | ---------------------------------------------------------------------------------- |
| `astro.config.mjs`       | Astro config with `emdash()` integration, database, and storage                    |
| `src/live.config.ts`     | EmDash loader registration (boilerplate -- don't modify)                           |
| `seed/seed.json`         | Schema definition + demo content (collections, fields, taxonomies, menus, widgets) |
| `emdash-env.d.ts`        | Generated types for collections (auto-regenerated on dev server start)             |
| `src/layouts/Base.astro` | Base layout with EmDash wiring (menus, search, page contributions)                 |
| `src/pages/`             | Astro pages -- all server-rendered                                                 |

## Skills

Agent skills are in `.agents/skills/`. Load them when working on specific tasks:

- **building-emdash-site** -- Querying content, rendering Portable Text, schema design, seed files, site features (menus, widgets, search, SEO, comments, bylines). Start here.
- **creating-plugins** -- Building EmDash plugins with hooks, storage, admin UI, API routes, and Portable Text block types.
- **emdash-cli** -- CLI commands for content management, seeding, type generation, and visual editing flow.

## Documentation

The EmDash docs are available as an MCP server at `https://docs.emdashcms.com/mcp`. When you need to verify an API, hook, config option, field type, or pattern, call `search_docs` against the live documentation rather than relying on training-data recall. The docs reflect current behaviour; assumptions may not.

This template ships with `.mcp.json`, `.cursor/mcp.json`, and `.vscode/mcp.json` so Claude Code, Cursor, and VS Code auto-discover the docs server. Other tools (OpenCode, Windsurf, etc.) need a manual one-time setup -- see [docs.emdashcms.com/docs-mcp](https://docs.emdashcms.com/docs-mcp).

## Rules

- All content pages must be server-rendered (`output: "server"`). No `getStaticPaths()` for CMS content.
- Image fields are objects (`{ src, alt }`), not strings. Use `<Image image={...} />` from `"emdash/ui"`.
- `entry.id` is the slug (for URLs). `entry.data.id` is the database ULID (for API calls like `getEntryTerms`).
- When Astro's cache is enabled, pass content-query hints to `Astro.cache.set(cacheHint)`. Use the `WithCacheHint` variants for site settings, menus, taxonomies, and widget areas rendered by cached routes.
- Taxonomy names in queries must match the seed's `"name"` field exactly (e.g., `"category"` not `"categories"`).

## This Template

The website of the **Kalon Afrika Foundation** (a Belgian vzw supporting children and communities in Fort Portal, Uganda), in English and Dutch. Content was imported from the old WordPress site (kalonafrika.org). The site started from the EmDash blog template and is being redesigned to the Kalon Afrika brand in small pull requests (see **Design rules** below). The frame (header, footer, menus, language switch, analytics), page routing, the home page and the inner pages (text, team, sponsors, donate), the contact page with its form, news, events and blog, and the WordPress cleanup (PR 6) are done.

## Pages

| Page | Path | Route file |
| --- | --- | --- |
| Home | `/` (English), `/nl/` (Dutch): the CMS page with slug `home`, rendered from its Sections (`src/views/Home.astro`) | `src/pages/index.astro`, `src/pages/nl/index.astro` |
| CMS page | `/en/<parent>/<slug>/`, `/nl/<parent>/<slug>/`: title band, the section's side menu, rich text, then Sections (`src/views/Page.astro`) | `src/pages/{en,nl}/[...path].astro` |
| Old flat page URL | `/pages/<slug>`, `/nl/pages/<slug>` | 301 to the nested URL (`src/pages/{,nl/}pages/[slug].astro`) |
| Event | `/en/news/events/<slug>/`, `/nl/nieuws/evenementen/<slug>/` (`src/views/EventDetail.astro`) | the same catch-all (`loadListingItem()` in `src/views/loaders.ts`) |
| Blog post | `/en/news/blog/<slug>/`, `/nl/nieuws/blog/<slug>/` (`src/views/BlogPost.astro`) | the same catch-all |
| Removed blog-template addresses | `/posts/…`, `/search`, `/tag/…`, `/rss.xml` (and `/nl/` mirrors) | 301 to the event/post, Blog or News page (`src/pages/{en,nl}/…`) |
| Old WordPress shop, category and feed addresses | `/nl/winkelwagen/`, `/shop/`, `/product/…`, `/category/en/news/events/`, `/feed/`, … | 301 in `src/middleware.ts` (rules in `src/utils/legacy-redirects.ts`): shop → Donate, categories → News/Events/Blog, feeds → News |

## Languages (i18n)

English pages live under `/en/` and Dutch under `/nl/`, as on the old site; only the English home page is unprefixed (`/`). The `i18n` block in `astro.config.mjs` maps the WordPress (Polylang) codes onto them: `{ path: "en", codes: ["en-GB", "en"] }` and `{ path: "nl", codes: ["nl-BE", "nl"] }`, with `routing: "manual"`. Don't switch to `prefixDefaultLocale`: Astro then 404s the EmDash admin. EmDash reads `Astro.currentLocale`, so content queries and menus follow the URL's locale without passing it.

- **Nested page URLs** come from the pages' **Parent page** reference field: `src/utils/page-paths.ts` builds a cached per-locale index (slug → nested path) and the catch-all route redirects every other spelling of an address (no trailing slash, flat URL, other language's slug) to the canonical one with a 301. The page with slug `home` is the locale's home page.
- **Side menu** on inner pages follows the header menu (`menuTrail()` in `src/utils/header-menu.ts`): the other pages under the same top-level item. There are no breadcrumbs (a team decision).
- **Header menu:** `src/utils/header-menu.ts` reads the CMS menus `english-menu-header` / `nederlands-menu-header` and cleans up what the WordPress import left: `/pages/<slug>` items get nested URLs, links to `kalonafrika.org` become site-relative, `#` items are dropdown labels, `#pll_switcher` marks the language link, and the item with CSS class `menu-button` is the orange Donate button.

- Page markup lives in `src/views/`. Each route has a thin file in `src/pages/` and a mirror in `src/pages/nl/` that renders the same view. Add a route by adding the view and **both** page files.
- `src/views/loaders.ts` holds the logic that needs a page file (redirects, 404 status). When a slug resolves to an entry in another language, the loader redirects to its translation in the requested locale, or else to the entry's own URL. It never shows English text under `/nl/`.
- `src/i18n/locales.ts`: `getLocale(Astro)`, `localizePath(path, locale)`, `localeTag(locale)`. Build every internal link with `localizePath()`.
- `src/i18n/ui.ts`: every string baked into a template, per locale. Never hard-code UI text in a view or component. The Dutch `tagline` there overrides the CMS tagline on `/nl/` pages.
- Post and page URLs use `entryPath()` / `entrySlug()` from `src/utils/entry-url.ts`. With i18n on, `entry.id` of a Dutch entry is `nl/<slug>`, so don't build URLs from `entry.id`.

## Schema

- `posts` collection (the **blog**): `title`, `featured_image`, `content` (Portable Text), `excerpt` (text). Comments off.
- `events` collection: `title`, `start_date` (required), `end_date` (optional), `location`, `featured_image`, `excerpt` (card summary), `content`, `button_label` / `button_url` (optional). Dates are shared by the translations. `src/utils/events.ts` reads them, shows and compares them in Belgian time (`Europe/Brussels`); an event is upcoming until its end, or without an end until the end of its start day. The site setting `timezone` is `Europe/Brussels` so the admin's date picker means Belgian time too.
- **Listing pages:** events and posts live under the CMS pages with slugs `events`/`evenementen` and `blog` (`LISTING_SLUGS` in `src/utils/listings.ts`; their URLs follow their Parent page). Renaming those slugs in the CMS means changing them there. Build item links with `itemPath()`.
- `pages` collection: `title`, `content` (Portable Text), `sections` (blocks), `parent` (reference to another page; shared by a page's translations). Nested URLs follow the parent chain.
- **Section blocks** (`sections` field, rendered by `src/components/Sections.astro`, one component per type in `src/components/sections/`): `hero`, `statement_band`, `notice_card`, `story_card`, `video`, `next_event`, `text_section`, `team_grid`, `sponsor_list`, `donate_details` (shows account number, reference and tax notice from Site details; giving levels are edited on the block), `event_list` (upcoming events as cards, then optionally past events), `post_list` (newest blog posts), `contact_details` (Belgium/Uganda details from Site details, a Forms plugin form picked by slug, and the Uganda map via `src/components/GoogleMap.astro`). Consecutive cards (notice/story) share one row. Button links go through `resolveHref()` in `src/utils/links.ts`, which also fixes `/pages/<slug>` and old kalonafrika.org links. Videos use `src/components/YouTube.astro` (click to load, youtube-nocookie). `next_event` shows the one next event that hasn't ended, or else its fallback text and button.
- `site_details` collection (not routable, one entry per locale, most fields shared): company number, Belgium and Uganda address/phone/e-mail, WhatsApp/Facebook/YouTube links, bank account number, payment reference, monthly giving levels, tax notice, the two logos, and the analytics IDs. Read it with `getSiteDetails(locale)` from `src/utils/site-details.ts`; the footer, Donate and Contact pages use it so nothing is typed twice.
- Taxonomies: `category`, `tag`.
- **hreflang:** routes that know a page's URL in each language pass `alternates` to `Base.astro`, which then writes the hreflang links itself (EmDash would build them from the collections' flat URL patterns, which don't exist here).
- **Sitemap:** `/sitemap.xml` comes from `src/pages/sitemap.xml.ts` (`src/utils/sitemap.ts`): every published page, event and blog post at its nested URL, with hreflang alternates. It replaces EmDash's sitemap for the same reason; `src/pages/sitemap-[collection].xml.ts` sends EmDash's per-collection sitemap addresses to it. Entries with SEO "noindex" are left out.

Site settings have `title` and `tagline`. The title renders in the header, the home page intro, and the footer; the tagline renders under the title in the home page intro and in the footer.

## Design rules (Kalon Afrika)

Same brand as the old site, new and cleaner layout ("direction A": familiar structure, tidied). These rules replace the blog template's neutral design. Implement visual changes through tokens and components, not one-off styles.

### Brand

| Use | Value |
| --- | --- |
| Accent orange: buttons, links, active menu item, eyebrows, icons | `#E35F21` |
| Header and dark bands | `#0A0A0A` |
| Footer / footer bottom bar | `#363A43` / `#2F333B` |
| Headings | `#4D4D4D` |
| Body text | `#6B6B6A` |
| Page background / cards | `#FFFFFF` |
| Card border, dividers | `#E6E4E0` |

- **One accent colour.** Orange is used as is, also for small text (a team decision). To keep it readable: links are **always underlined** (except in the footer, where the white links underline on hover and focus only), and white text on orange buttons is bold and at least 19px (WCAG "large text"). Don't introduce a darker orange or a second accent colour without asking.
- **Light only.** No dark mode.
- **Font:** Montserrat for everything, self-hosted from `@fontsource-variable/montserrat` (imported in `Base.astro`). Weight and size carry the hierarchy. No second typeface. Don't move it back to Astro's `fonts:` config: in Cloudflare dev mode the font data disappears after the dev server restarts itself and every page then fails with `FontFamilyNotFound`.
- **Logos** (media library): `Original-on-Transparent.png` (orange heart, white text) on the black header and the footer, a team decision. It is the Site details field "Dark background logo" (`logo_dark_bg`), which the header and footer read. `White-on-Transparent.png` is the all-white alternative. `cropped-KalonAfrika_SiteIcon.png` / `cropped-Favicon-Logo.png` are for icons. Use the high-resolution files, never the 231x55 one.

### Type

- Body 15px / 26px line height. Lead paragraphs 18-19px.
- Page title 36px (28px on phones). Hero title 60px (34px on phones). Section headings 24-30px. All headings semibold (600).
- Eyebrow labels and the main menu: 12px, bold, uppercase, letter-spaced (0.1-0.12em). Eyebrows are orange.

### Layout

- **Container** 1170px plus 24px side padding (18px on phones). **Text column** at most 68ch: never let body text run the full container width.
- **Header:** solid `#0A0A0A`, 80px, on every page (never transparent over a photo, so the logo can't sit on top of hero text). Logo left; uppercase menu; active item gets a 2px orange underline; square orange Donate button; the language link (`NL` / `EN`) goes to the same page in the other language. Dropdowns are white. On phones: hamburger opening a full-width white list with thin orange dividers and expandable sub-menus.
- **Home** (top to bottom, all editable blocks): full-width hero photo with a dark gradient, title and white outline button bottom-left; black statement band with an orange button; notice card and story card side by side (stacked on phones); documentary video.
- **Inner pages:** black title band with the page title (no breadcrumbs); on desktop a sticky side menu with the pages of the current section next to the text column; on phones that menu becomes a horizontally scrolling tab row above the text.
- **Cards:** white, 1px `#E6E4E0` border, 10px radius, no heavy shadows. Buttons have 4px radius.
- **Footer:** `#363A43`, five columns (logo + ondernemingsnummer, Belgium, Uganda, Connect, Donate), stacked on phones; bottom bar `#2F333B` with copyright, privacy policy, other language, cookie settings; back-to-top button. Footer content comes from the CMS, never from code.
- **Spacing:** sections 56-72px apart on desktop, about 40px on phones. No large empty gaps.
- No sideways scrolling at 360px width. Check phone width for every change.

### Content and editing

- Editors must be able to change everything without code. Pages are built from **section blocks** (Hero, Statement band, Notice card, Story card, Video, Team grid, Sponsor list, Donate tiers, Contact details + form, Text). Fixed UI strings live in `src/i18n/ui.ts`, per locale.
- **Events** are their own collection (start date, optional end date, location). Comments are off.
- **Bank account number:** always read it from the CMS (Donate page / footer settings). Never type it from memory.
- Donations are currently **not** tax-deductible. Don't write otherwise; the Donate block has an editable tax notice for when this changes.
- The name is always **Kalon Afrika**, never "Kalon Africa". The footer labels BE1006523468 "Ondernemingsnummer" (Dutch) / "Company number" (English).

### URLs

Keep the old WordPress addresses exactly, with nested paths and trailing slashes. English home is `/`, Dutch home is `/nl/`. `/en/` and `/nl/home/` redirect (301) to them; any other changed address gets a 301 too.

| English | Dutch |
| --- | --- |
| `/en/about-us/` | `/nl/over-ons/` |
| `/en/about-us/our-story/` | `/nl/over-ons/ons-verhaal/` |
| `/en/about-us/our-team/` | `/nl/over-ons/ons-team/` |
| `/en/about-us/mission-and-vision/` | `/nl/over-ons/missie-en-visie/` |
| `/en/about-us/contact-us/` | `/nl/over-ons/contacteer-ons/` |
| `/en/our-programs/` | `/nl/onze-programmas/` |
| `/en/our-programs/scholarships/` | `/nl/onze-programmas/studiebeurzen/` |
| `/en/our-programs/skills-development/` | `/nl/onze-programmas/vaardigheidsontwikkeling/` |
| `.../skills-development/sports-academy/` | `.../vaardigheidsontwikkeling/sportacademie/` |
| `.../skills-development/it-academy/` | `.../vaardigheidsontwikkeling/informatica/` |
| `/en/get-involved/` | `/nl/doe-mee/` |
| `/en/sponsors/` | `/nl/sponsors/` |
| `/en/news/`, `/en/news/blog/`, `/en/news/events/` | `/nl/nieuws/`, `/nl/nieuws/blog/`, `/nl/nieuws/evenementen/` |
| `/en/news/events/<slug>/` | `/nl/nieuws/evenementen/<slug>/` |
| `/en/donate/` | `/nl/doneer/` |
| `/en/privacy-policy/` | `/nl/privacyverklaring/` |

### Privacy and third parties

- YouTube (use `youtube-nocookie.com`) loads only after a click, with a line saying what will load. Until then the cover is the block's cover photo, or else the video's thumbnail served from our own domain (`/video-cover/<id>.jpg`, fetched server-side), so the visitor's browser never contacts Google before the click. Google Maps loads after the visitor accepted the cookie banner, or else on a "Show map" click; an "Open in Google Maps" link is always shown. The banner fires a `kalon:consent` event and names only the Google services the page uses.
- **Cloudflare Web Analytics** runs for everyone (no cookies). **Google Analytics** loads only after the visitor accepts the cookie banner; the "Cookie settings" footer link reopens the choice. No other trackers. The privacy policy must match what the site actually loads.
- Both IDs are Site details fields (`cf_analytics_token`, `ga_measurement_id`); an empty field switches that service off. See `src/components/Analytics.astro`.

### Contact form and e-mail

- Built with the **EmDash Forms plugin** (`@emdash-cms/plugin-forms`, registered in `astro.config.mjs`): one form per language (slugs `contact-en`, `contact-nl`), edited under **Forms** in the admin; submissions are stored there (inbox, CSV export). The `contact_details` block embeds the form by slug. The plugin's few fixed English browser messages are swapped for `ui.ts` strings in `ContactDetails.astro`.
- Fields Name, Email, Subject, Message, all required. Spam protection with Cloudflare Turnstile. No auto-reply to visitors.
- Every submission is stored in the CMS **and** e-mailed to info@kalonafrika.org through Google Workspace SMTP, using EmDash's built-in SMTP sender. The e-mail is *from* website@kalonafrika.org; the visitor's address goes in **Reply-To**, never in From (that would fail DMARC).
- SMTP settings are `EMAIL_SMTP_*` vars in `wrangler.jsonc` (no secrets there). Secrets: the Google app password is the Worker secret `EMAIL_SMTP_PASS`; `EMDASH_ENCRYPTION_KEY` is a Worker secret too (never replace it: settings encrypted with it become unreadable). The Turnstile site key and secret are entered in the admin under **Forms → Settings**, where the plugin stores the secret encrypted with that key. Never commit any of them.
- Mail can't be tested from a cloud session (no outbound SMTP); in local dev EmDash logs each e-mail to the dev server console instead.
- **Never enable Cloudflare Email Routing on kalonafrika.org**: it replaces the MX records, and the foundation's mail runs on Google Workspace. Don't add Cloudflare to the SPF record.

### Working on content

- Ask before changing or deleting CMS content. Show a preview of the change first. Media deletion is permanent: list the files and get confirmation.
- The repository is public: commit no backups, exports, screenshots or private data.

### What not to do

- Don't add a second accent colour, a darker orange, coloured section backgrounds or dark mode.
- Don't replace Montserrat or add a display face.
- Don't make the header transparent over photos, or put text where the logo can cover it.
- Don't let body text run wider than 68ch.
- Don't load YouTube, Google Maps or Google Analytics before the visitor's click or consent.
- Don't hard-code content editors should own (footer details, notices, team members, sponsors, amounts).
