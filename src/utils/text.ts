/** Plain text from a summary that may still hold HTML from the WordPress import. */
export function plainText(value: string | null | undefined): string {
	if (!value) return "";
	return value
		.replace(/<[^>]*>/g, " ")
		.replace(/&nbsp;/g, " ")
		.replace(/&amp;/g, "&")
		.replace(/&#8217;|&rsquo;/g, "’")
		.replace(/\s+/g, " ")
		.trim();
}
