// The links of the page of the manual that lead to a place of the section shown, which the page
// scrolls to itself, smoothly, rather than leave them to SvelteKit, which would jump there.

/** A link, as the page reads it: its address in full, and the tab it opens in. */
export interface Link {
	readonly href: string;
	readonly target: string;
}

/**
 * The anchor that `link` leads to in the section shown at the address `shown`, whose own address
 * is `sectionPath` (`/manual/your-first-program`): `''` for the section itself, its top; nothing
 * for a link to another page, or one that opens another tab. `/manual` shows the first section,
 * whose links name it (`/manual/your-first-program#comments`): a link to either address is in the
 * section.
 */
export function anchorInSection(
	link: Link,
	shown: string,
	sectionPath: string
): string | undefined {
	if (link.target !== '') return undefined;
	const to = new URL(link.href, shown);
	const here = new URL(shown);
	if (to.origin !== here.origin || to.search !== here.search) return undefined;
	if (to.pathname !== here.pathname && to.pathname !== sectionPath) return undefined;
	return to.hash.slice(1);
}
