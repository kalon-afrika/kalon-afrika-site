import type { Locale } from "./locales";

/**
 * Interface strings for every locale. `en` defines the shape; every other
 * locale must provide the same keys (checked by `satisfies`).
 *
 * Content (posts, pages, menus, terms) is translated in the CMS. Only text
 * baked into the templates belongs here.
 */
const en = {
	// Layout
	skipToContent: "Skip to content",
	mainNav: "Main",
	siteSearch: "Site",
	search: "Search",
	searching: "Searching…",
	noResults: "No results found",
	admin: "Admin",
	language: "Language",
	navigate: "Navigate",
	connect: "Connect",
	rssFeed: "RSS feed",
	rssFeedTitle: (site: string) => `${site} RSS Feed`,
	poweredBy: "Powered by",
	colorTheme: "Color theme",
	themeLight: "Light",
	themeDark: "Dark",
	themeSystem: "System",
	/** Replaces the CMS tagline in this locale; null keeps the CMS value. */
	tagline: null as string | null,

	// Shared
	untitled: "Untitled",
	tags: "Tags",
	allPosts: "All posts",
	browseAllPosts: "Browse all posts",
	firstPage: "First page",
	nextPage: "Next page",
	pagination: "Pagination",
	noMorePosts: "No more posts",
	noPostsYet: "No posts yet",
	readingTime: (minutes: number) => `${minutes} min read`,
	and: "and",

	// Home
	homeEyebrow: "Blog",
	createFirstPost: "Create your first post in the admin panel.",
	createPost: "Create a post",
	latestPosts: "Latest posts",
	viewAll: "View all",
	viewAllSuffix: " posts",

	// Post cards and post detail
	readArticle: "Read article",
	author: (count: number): string => (count === 1 ? "Author" : "Authors"),
	published: "Published",
	readingTimeLabel: "Reading time",
	readingTimeShort: (minutes: number) => `${minutes} min`,
	discussion: "Discussion",
	onThisPage: "On this page",
	moreFromBlog: "More from the blog",
	continueReading: "Continue reading",

	// Comments (undefined keeps EmDash's built-in English text)
	comments: {} as {
		heading?: (count: number) => string;
		member?: string;
		like?: string;
	},
	commentForm: {} as {
		name?: string;
		email?: string;
		comment?: string;
		submit?: string;
		submitting?: string;
		published?: string;
		pending?: string;
		error?: string;
		networkError?: string;
	},

	// Archive
	archiveTitle: "All Posts",
	archiveDescription: "Browse all blog posts",
	archiveEyebrow: "Archive",
	archiveLead: "Every post, newest first.",
	archiveEnd: "You have reached the end of the archive.",
	archiveEmpty: "Published posts will show up here.",

	// Category and tag archives
	categoryEyebrow: "Category",
	categoryTitle: (term: string) => `${term} posts`,
	categoryDescription: (term: string) => `All posts in ${term}`,
	categoryLead: (term: string) => `Posts filed under ${term}, newest first.`,
	categoryEmpty: (term: string) => `No posts have been filed under ${term} so far.`,
	tagEyebrow: "Tag",
	tagTitle: (term: string) => `Posts tagged "${term}"`,
	tagDescription: (term: string) => `All posts tagged with ${term}`,
	tagLead: (term: string) => `Posts tagged ${term}, newest first.`,
	tagEmpty: (term: string) => `No posts have been tagged ${term} so far.`,
	nothingHereYet: "Nothing here yet",
	pastLastPost: "This page is past the last post.",
	backToFirstPage: "Back to the first page",

	// Search
	searchTitle: (query: string) => `Search: ${query}`,
	searchDescription: "Search blog posts",
	searchHeading: "What are you looking for?",
	searchFormLabel: "Posts",
	searchPosts: "Search posts",
	searchHint: "Searches post titles and full text. Not sure where to start?",
	searchUnavailable: "Search isn't available right now",
	tryAgainLater: "Please try again later.",
	topResults: (count: number) => `Top ${count} results`,
	resultCount: (count: number) => `${count} ${count === 1 ? "result" : "results"}`,
	resultsFor: "for",
	noResultsFor: "No results for",
	noResultsHelp:
		"Check the spelling, try fewer or different words, or browse every post instead.",

	// 404
	notFoundTitle: "Page not found",
	notFoundCode: "Error 404",
	notFoundLead: "The page you’re looking for doesn’t exist or may have moved.",
	goHome: "Go home",
	browsePosts: "Browse posts",
	orSearchPosts: "Or search posts",
};

export type UiStrings = typeof en;

// Draft translations (Belgian-neutral Dutch), to be reviewed.
const nl = {
	// Layout
	skipToContent: "Naar de inhoud",
	mainNav: "Hoofdmenu",
	siteSearch: "Website",
	search: "Zoeken",
	searching: "Bezig met zoeken…",
	noResults: "Geen resultaten gevonden",
	admin: "Beheer",
	language: "Taal",
	navigate: "Navigatie",
	connect: "Volg ons",
	rssFeed: "RSS-feed",
	rssFeedTitle: (site: string) => `RSS-feed van ${site}`,
	poweredBy: "Gemaakt met",
	colorTheme: "Kleurthema",
	themeLight: "Licht",
	themeDark: "Donker",
	themeSystem: "Systeem",
	tagline: "Kwetsbare levens veerkrachtiger maken en het milieu beschermen.",

	// Shared
	untitled: "Zonder titel",
	tags: "Tags",
	allPosts: "Alle berichten",
	browseAllPosts: "Alle berichten bekijken",
	firstPage: "Eerste pagina",
	nextPage: "Volgende pagina",
	pagination: "Paginering",
	noMorePosts: "Geen berichten meer",
	noPostsYet: "Nog geen berichten",
	readingTime: (minutes: number) => `${minutes} min leestijd`,
	and: "en",

	// Home
	homeEyebrow: "Blog",
	createFirstPost: "Maak je eerste bericht aan in het beheerpaneel.",
	createPost: "Bericht aanmaken",
	latestPosts: "Recente berichten",
	viewAll: "Alles bekijken",
	viewAllSuffix: " berichten",

	// Post cards and post detail
	readArticle: "Lees het artikel",
	author: (count: number) => (count === 1 ? "Auteur" : "Auteurs"),
	published: "Gepubliceerd",
	readingTimeLabel: "Leestijd",
	readingTimeShort: (minutes: number) => `${minutes} min`,
	discussion: "Reacties",
	onThisPage: "Op deze pagina",
	moreFromBlog: "Meer van de blog",
	continueReading: "Lees verder",

	// Comments
	comments: {
		heading: (count: number) =>
			count === 0 ? "Nog geen reacties" : count === 1 ? "1 reactie" : `${count} reacties`,
		member: "Lid",
		like: "Vind ik leuk",
	},
	commentForm: {
		name: "Naam",
		email: "E-mail",
		comment: "Reactie",
		submit: "Reactie plaatsen",
		submitting: "Bezig met verzenden…",
		published: "Je reactie is geplaatst",
		pending: "Je reactie wordt eerst nagekeken",
		error: "Je reactie kon niet worden geplaatst. Controleer de velden en probeer het opnieuw.",
		networkError: "Netwerkfout. Probeer het opnieuw.",
	},

	// Archive
	archiveTitle: "Alle berichten",
	archiveDescription: "Bekijk alle blogberichten",
	archiveEyebrow: "Archief",
	archiveLead: "Alle berichten, de nieuwste eerst.",
	archiveEnd: "Je hebt het einde van het archief bereikt.",
	archiveEmpty: "Gepubliceerde berichten verschijnen hier.",

	// Category and tag archives
	categoryEyebrow: "Categorie",
	categoryTitle: (term: string) => `Berichten in ${term}`,
	categoryDescription: (term: string) => `Alle berichten in ${term}`,
	categoryLead: (term: string) => `Berichten in ${term}, de nieuwste eerst.`,
	categoryEmpty: (term: string) => `Er staan nog geen berichten in ${term}.`,
	tagEyebrow: "Tag",
	tagTitle: (term: string) => `Berichten met de tag ‘${term}’`,
	tagDescription: (term: string) => `Alle berichten met de tag ${term}`,
	tagLead: (term: string) => `Berichten met de tag ${term}, de nieuwste eerst.`,
	tagEmpty: (term: string) => `Er zijn nog geen berichten met de tag ${term}.`,
	nothingHereYet: "Hier staat nog niets",
	pastLastPost: "Deze pagina ligt voorbij het laatste bericht.",
	backToFirstPage: "Terug naar de eerste pagina",

	// Search
	searchTitle: (query: string) => `Zoeken: ${query}`,
	searchDescription: "Zoek in de blogberichten",
	searchHeading: "Waar ben je naar op zoek?",
	searchFormLabel: "Berichten",
	searchPosts: "Zoek in berichten",
	searchHint: "Doorzoekt de titels en volledige tekst van berichten. Weet je niet waar te beginnen?",
	searchUnavailable: "Zoeken is momenteel niet beschikbaar",
	tryAgainLater: "Probeer het later opnieuw.",
	topResults: (count: number) => `Top ${count} resultaten`,
	resultCount: (count: number) => `${count} ${count === 1 ? "resultaat" : "resultaten"}`,
	resultsFor: "voor",
	noResultsFor: "Geen resultaten voor",
	noResultsHelp:
		"Controleer de spelling, probeer minder of andere woorden, of bekijk alle berichten.",

	// 404
	notFoundTitle: "Pagina niet gevonden",
	notFoundCode: "Fout 404",
	notFoundLead: "De pagina die je zoekt bestaat niet of is verplaatst.",
	goHome: "Naar de homepage",
	browsePosts: "Berichten bekijken",
	orSearchPosts: "Of zoek in berichten",
} satisfies UiStrings;

const ui: Record<Locale, UiStrings> = { en, nl };

/** Interface strings for a locale. */
export function useTranslations(locale: Locale): UiStrings {
	return ui[locale];
}
