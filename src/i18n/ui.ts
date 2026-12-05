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
	connect: "Connect with us",
	rssFeed: "RSS feed",
	rssFeedTitle: (site: string) => `${site} RSS Feed`,
	poweredBy: "Powered by",
	colorTheme: "Color theme",
	themeLight: "Light",
	themeDark: "Dark",
	themeSystem: "System",
	/** Replaces the CMS tagline in this locale; null keeps the CMS value. */
	tagline: null as string | null,

	// Header and footer (Kalon Afrika frame)
	openMenu: "Open menu",
	closeMenu: "Close menu",
	showSubmenu: (label: string) => `Show ${label} submenu`,
	switchTo: (language: string) => `Read this page in ${language}`,
	companyNumber: "Company number",
	belgium: "Belgium",
	uganda: "Uganda",
	connectWithUs: "Connect with us",
	donate: "Donate",
	perMonth: "/month",
	privacyPolicy: "Privacy policy",
	cookieSettings: "Cookie settings",
	backToTop: "Back to top",
	/** Cookie banner: the intro, one phrase per Google service on the page, then the outro. */
	consentIntro: "With your permission we use",
	consentGa: "Google Analytics, to see how visitors use this site",
	consentMaps: "Google Maps, to show where we are",
	consentAnd: "and",
	consentOutro: "Google can set cookies for this. You can change your choice at any time under Cookie settings.",
	consentAccept: "Accept",
	consentDecline: "Decline",

	// Inner pages
	breadcrumbs: "Breadcrumbs",
	home: "Home",
	residence: "Place of residence",
	readQuote: (name: string) => `Read ${name}'s words`,
	visitWebsite: "Visit website",
	accountNumber: "Account number",
	paymentReference: "Reference",

	// Contact page
	phone: "Phone",
	email: "E-mail",
	showMap: "Show map",
	mapNotice: "The map comes from Google Maps. Showing it loads content from google.com, which can set cookies.",
	openInGoogleMaps: "Open in Google Maps",
	mapTitle: "Map",
	formSending: "Sending…",
	formError: "Something went wrong. Please try again, or e-mail us.",
	formNetworkError: "No connection. Please check your internet and try again.",
	formRequired: "Please fill in this field.",
	formInvalidEmail: "Please enter a valid e-mail address.",
	formInvalid: "Please check this field.",

	// News, events and blog
	eventWhen: "When",
	eventWhere: "Where",
	moreInfo: "More info",
	upcomingEvents: "Upcoming events",
	pastEvents: "Past events",
	backToEvents: "All events",
	backToBlog: "All blog posts",
	readMore: "Read more",
	nextEventEyebrow: "Next event",

	// Home sections
	noticeEyebrow: "Notice",
	readFullNotice: "Read the full notice",
	hideFullNotice: "Hide the full notice",
	playVideo: (title: string) => `Play video: ${title}`,
	videoNotice: "Plays on YouTube. Clicking loads content from youtube.com.",
	videoFallbackTitle: "Video",
	homeLink: "Kalon Afrika Foundation, home",
	whatsapp: "WhatsApp",
	facebook: "Facebook",
	youtube: "YouTube",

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

// Belgian Dutch. "Artikels" for posts; tagline is a draft.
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
	navigate: "Navigeer",
	connect: "Volg ons",
	rssFeed: "RSS-feed",
	rssFeedTitle: (site: string) => `RSS-feed van ${site}`,
	poweredBy: "Gemaakt met",
	colorTheme: "Kleurthema",
	themeLight: "Licht",
	themeDark: "Donker",
	themeSystem: "Systeem",
	tagline: "Kwetsbare levens veerkrachtiger maken en het milieu beschermen.",

	// Header and footer (Kalon Afrika frame)
	openMenu: "Menu openen",
	closeMenu: "Menu sluiten",
	showSubmenu: (label: string) => `Submenu ${label} tonen`,
	switchTo: (language: string) => `Lees deze pagina in het ${language}`,
	companyNumber: "Ondernemingsnummer",
	belgium: "België",
	uganda: "Oeganda",
	connectWithUs: "Volg ons",
	donate: "Doneer",
	perMonth: "/maand",
	privacyPolicy: "Privacyverklaring",
	cookieSettings: "Cookie-instellingen",
	backToTop: "Terug naar boven",
	consentIntro: "Met je toestemming gebruiken we",
	consentGa: "Google Analytics, om te zien hoe bezoekers deze site gebruiken",
	consentMaps: "Google Maps, om te tonen waar we zijn",
	consentAnd: "en",
	consentOutro: "Google kan daarvoor cookies plaatsen. Je kan je keuze altijd wijzigen via Cookie-instellingen.",
	consentAccept: "Aanvaarden",
	consentDecline: "Weigeren",

	// Inner pages
	breadcrumbs: "Kruimelpad",
	home: "Home",
	residence: "Woonplaats",
	readQuote: (name: string) => `Lees de woorden van ${name}`,
	visitWebsite: "Bezoek website",
	accountNumber: "Rekeningnummer",
	paymentReference: "Mededeling",

	// Contact page
	phone: "Telefoon",
	email: "E-mail",
	showMap: "Toon kaart",
	mapNotice: "De kaart komt van Google Maps. Ze tonen laadt inhoud van google.com, dat cookies kan plaatsen.",
	openInGoogleMaps: "Open in Google Maps",
	mapTitle: "Kaart",
	formSending: "Bezig met verzenden…",
	formError: "Er ging iets mis. Probeer het opnieuw, of stuur ons een e-mail.",
	formNetworkError: "Geen verbinding. Controleer je internet en probeer het opnieuw.",
	formRequired: "Vul dit veld in.",
	formInvalidEmail: "Vul een geldig e-mailadres in.",
	formInvalid: "Controleer dit veld.",

	// News, events and blog
	eventWhen: "Wanneer",
	eventWhere: "Waar",
	moreInfo: "Meer info",
	upcomingEvents: "Komende evenementen",
	pastEvents: "Voorbije evenementen",
	backToEvents: "Alle evenementen",
	backToBlog: "Alle blogberichten",
	readMore: "Lees meer",
	nextEventEyebrow: "Volgend evenement",

	// Home sections
	noticeEyebrow: "Mededeling",
	readFullNotice: "Lees de volledige mededeling",
	hideFullNotice: "Verberg de volledige mededeling",
	playVideo: (title: string) => `Video afspelen: ${title}`,
	videoNotice: "Speelt af via YouTube. Klikken laadt inhoud van youtube.com.",
	videoFallbackTitle: "Video",
	homeLink: "Kalon Afrika Foundation, home",
	whatsapp: "WhatsApp",
	facebook: "Facebook",
	youtube: "YouTube",

	// Shared
	untitled: "Zonder titel",
	tags: "Tags",
	allPosts: "Alle artikels",
	browseAllPosts: "Alle artikels bekijken",
	firstPage: "Eerste pagina",
	nextPage: "Volgende pagina",
	pagination: "Paginering",
	noMorePosts: "Geen artikels meer",
	noPostsYet: "Nog geen artikels",
	readingTime: (minutes: number) => `${minutes} min leestijd`,
	and: "en",

	// Home
	homeEyebrow: "Blog",
	createFirstPost: "Maak je eerste artikel aan in het beheerpaneel.",
	createPost: "Artikel aanmaken",
	latestPosts: "Recente artikels",
	viewAll: "Alles bekijken",
	viewAllSuffix: " artikels",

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
	archiveTitle: "Alle artikels",
	archiveDescription: "Bekijk alle blogartikels",
	archiveEyebrow: "Archief",
	archiveLead: "Alle artikels, de nieuwste eerst.",
	archiveEnd: "Je hebt het einde van het archief bereikt.",
	archiveEmpty: "Gepubliceerde artikels verschijnen hier.",

	// Category and tag archives
	categoryEyebrow: "Categorie",
	categoryTitle: (term: string) => `Artikels in ${term}`,
	categoryDescription: (term: string) => `Alle artikels in ${term}`,
	categoryLead: (term: string) => `Artikels in ${term}, de nieuwste eerst.`,
	categoryEmpty: (term: string) => `Er staan nog geen artikels in ${term}.`,
	tagEyebrow: "Tag",
	tagTitle: (term: string) => `Artikels met de tag ‘${term}’`,
	tagDescription: (term: string) => `Alle artikels met de tag ${term}`,
	tagLead: (term: string) => `Artikels met de tag ${term}, de nieuwste eerst.`,
	tagEmpty: (term: string) => `Er zijn nog geen artikels met de tag ${term}.`,
	nothingHereYet: "Hier staat nog niets",
	pastLastPost: "Deze pagina ligt voorbij het laatste artikel.",
	backToFirstPage: "Terug naar de eerste pagina",

	// Search
	searchTitle: (query: string) => `Zoeken: ${query}`,
	searchDescription: "Zoek in de blogartikels",
	searchHeading: "Waar ben je naar op zoek?",
	searchFormLabel: "Artikels",
	searchPosts: "Zoek in artikels",
	searchHint: "Doorzoekt de titels en volledige tekst van artikels. Weet je niet waar te beginnen?",
	searchUnavailable: "Zoeken is momenteel niet beschikbaar",
	tryAgainLater: "Probeer het later opnieuw.",
	topResults: (count: number) => `Top ${count} resultaten`,
	resultCount: (count: number) => `${count} ${count === 1 ? "resultaat" : "resultaten"}`,
	resultsFor: "voor",
	noResultsFor: "Geen resultaten voor",
	noResultsHelp:
		"Controleer de spelling, probeer minder of andere woorden, of bekijk alle artikels.",

	// 404
	notFoundTitle: "Pagina niet gevonden",
	notFoundCode: "Fout 404",
	notFoundLead: "De pagina die je zoekt bestaat niet of is verplaatst.",
	goHome: "Naar de homepage",
	browsePosts: "Artikels bekijken",
	orSearchPosts: "Of zoek in artikels",
} satisfies UiStrings;

const ui: Record<Locale, UiStrings> = { en, nl };

/** Interface strings for a locale. */
export function useTranslations(locale: Locale): UiStrings {
	return ui[locale];
}
