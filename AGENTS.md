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

The website of the **Kalon Afrika Foundation** (a Belgian vzw supporting children and communities in Fort Portal, Uganda), in English and Dutch. Content was imported from the old WordPress site (kalonafrika.org). The site started from the EmDash blog template; it is being redesigned to the Kalon Afrika brand in small pull requests (see **Design rules** below). Until the redesign lands, the Pages, Schema and i18n sections describe the template code as it is today.

## Pages

| Page        | Path               | What it shows                                                                                                                  |
| ----------- | ------------------ | ------------------------------------------------------------------------------------------------------------------------------ |
| Home        | `/`                | Site title and tagline, featured post card (first post with an image), latest posts grid                                       |
| (Dutch)     | `/nl/…`            | Every route below is mirrored under `/nl/`, as is `/nl/rss.xml`                                                                 |
| All posts   | `/posts`           | Post rows with thumbnails, excerpts, bylines, and tag chips; cursor pagination                                                 |
| Post detail | `/posts/[slug]`    | Tags, title, excerpt, featured image, then a three-column reading view: meta rail, body, table of contents and sidebar widgets |
| Search      | `/search`          | Full-text search over posts; matching title terms are highlighted                                                              |
| Page        | `/pages/[slug]`    | Static page content (Portable Text)                                                                                            |
| Category    | `/category/[slug]` | Card grid of posts in a category                                                                                               |
| Tag         | `/tag/[slug]`      | Card grid of posts with a tag                                                                                                  |
| RSS         | `/rss.xml`         | Generated feed                                                                                                                 |

## Languages (i18n)

English is the default locale at the root; Dutch lives under `/nl/`. The `i18n` block in `astro.config.mjs` maps the WordPress (Polylang) codes onto them: `{ path: "en", codes: ["en-GB", "en"] }` and `{ path: "nl", codes: ["nl-BE", "nl"] }`. EmDash reads `Astro.currentLocale`, so content queries, menus and live search follow the URL's locale without passing it.

- Page markup lives in `src/views/`. Each route has a thin file in `src/pages/` and a mirror in `src/pages/nl/` that renders the same view. Add a route by adding the view and **both** page files.
- `src/views/loaders.ts` holds the logic that needs a page file (redirects, 404 status). When a slug resolves to an entry in another language, the loader redirects to its translation in the requested locale, or else to the entry's own URL. It never shows English text under `/nl/`.
- `src/i18n/locales.ts`: `getLocale(Astro)`, `localizePath(path, locale)`, `localeTag(locale)`. Build every internal link with `localizePath()`.
- `src/i18n/ui.ts`: every string baked into a template, per locale. Never hard-code UI text in a view or component. The Dutch `tagline` there overrides the CMS tagline on `/nl/` pages.
- Post and page URLs use `entryPath()` / `entrySlug()` from `src/utils/entry-url.ts`. With i18n on, `entry.id` of a Dutch entry is `nl/<slug>`, so don't build URLs from `entry.id`.

## Schema

- `posts` collection: `title`, `featured_image`, `content` (Portable Text), `excerpt` (text).
- `pages` collection: `title`, `content` (Portable Text). Used for `/about` etc.
- Taxonomies: `category`, `tag`.
- Single `primary` menu (Home, About, Posts by default).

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

- **One accent colour.** Orange is used as is, also for small text (a team decision). To keep it readable: links are **always underlined**, and white text on orange buttons is bold and at least 19px (WCAG "large text"). Don't introduce a darker orange or a second accent colour without asking.
- **Light only.** No dark mode.
- **Font:** Montserrat, self-hosted, for everything. Weight and size carry the hierarchy. No second typeface.
- **Logos** (media library): `White-on-Transparent.png` on the black header and the footer, `Original-on-Transparent.png` on light backgrounds, `cropped-KalonAfrika_SiteIcon.png` / `cropped-Favicon-Logo.png` for icons. Use the high-resolution files, never the 231x55 one.

### Type

- Body 15px / 26px line height. Lead paragraphs 18-19px.
- Page title 36px (28px on phones). Hero title 60px (34px on phones). Section headings 24-30px. All headings semibold (600).
- Eyebrow labels and the main menu: 12px, bold, uppercase, letter-spaced (0.1-0.12em). Eyebrows are orange.

### Layout

- **Container** 1170px plus 24px side padding (18px on phones). **Text column** at most 68ch: never let body text run the full container width.
- **Header:** solid `#0A0A0A`, 80px, on every page (never transparent over a photo, so the logo can't sit on top of hero text). Logo left; uppercase menu; active item gets a 2px orange underline; square orange Donate button; the language link (`NL` / `EN`) goes to the same page in the other language. Dropdowns are white. On phones: hamburger opening a full-width white list with thin orange dividers and expandable sub-menus.
- **Home** (top to bottom, all editable blocks): full-width hero photo with a dark gradient, title and white outline button bottom-left; black statement band with an orange button; notice card and story card side by side (stacked on phones); documentary video.
- **Inner pages:** black title band with breadcrumbs and the page title; on desktop a sticky side menu with the pages of the current section next to the text column; on phones that menu becomes a horizontally scrolling tab row above the text.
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

- YouTube (use `youtube-nocookie.com`) and Google Maps load only after a click, with a line saying what will load.
- **Cloudflare Web Analytics** runs for everyone (no cookies). **Google Analytics** loads only after the visitor accepts the cookie banner; the "Cookie settings" footer link reopens the choice. No other trackers. The privacy policy must match what the site actually loads.

### Contact form and e-mail

- Fields Name, Email, Subject, Message, all required. Spam protection with Cloudflare Turnstile.
- Every submission is stored in the CMS **and** e-mailed through Google Workspace SMTP. The e-mail is *from* the Workspace account; the visitor's address goes in **Reply-To**, never in From (that would fail DMARC).
- SMTP and Turnstile secrets are Worker secrets (`wrangler secret put`), never committed and never in `wrangler.jsonc`.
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
