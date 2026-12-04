import cloudflare from "@astrojs/cloudflare";
import react from "@astrojs/react";
import { d1, r2 } from "@emdash-cms/cloudflare";
import { formsPlugin } from "@emdash-cms/plugin-forms";
import { defineConfig } from "astro/config";
import emdash from "emdash/astro";
import { Features } from "lightningcss";

export default defineConfig({
	output: "server",
	adapter: cloudflare(),
	// English pages live under /en/ and Dutch under /nl/, as on the old
	// WordPress site; `/` still serves the English home page
	// (redirectToDefaultLocale: false). Each locale's `codes`
	// lists the WordPress (Polylang) locale first, so `Astro.currentLocale`
	// and <html lang> report en-GB / nl-BE, and EmDash maps content imported
	// with those codes onto the `en` / `nl` content locales.
	i18n: {
		defaultLocale: "en",
		locales: [
			{ path: "en", codes: ["en-GB", "en"] },
			{ path: "nl", codes: ["nl-BE", "nl"] },
		],
		routing: "manual",
	},
	image: {
		layout: "constrained",
		responsiveStyles: true,
	},
	vite: {
		css: {
			// Keep light-dark() native so the footer theme switcher works in
			// production. For older browsers, Lightning CSS otherwise rewrites
			// it into variables that follow only prefers-color-scheme, which the
			// :root.light / :root.dark color-scheme rules in Base.astro can't
			// reach. Browsers without light-dark() get the light fallback in
			// tokens.css.
			lightningcss: { exclude: Features.LightDark },
		},
	},
	integrations: [
		react(),
		emdash({
			database: d1({ binding: "DB", session: "auto", coalesce: true }),
			storage: r2({ binding: "MEDIA" }),
			migrations: { runtime: "check", dev: "auto" },
			// Decoding photos for blurry placeholders exceeds Worker limits during media import.
			imagePlaceholders: false,
			// Contact form: forms, submissions inbox and CSV export in the admin.
			// Mail goes out through EmDash's built-in SMTP sender (EMAIL_SMTP_*).
			plugins: [formsPlugin({ defaultSpamProtection: "turnstile" })],
		}),
	],
	devToolbar: { enabled: false },
});
