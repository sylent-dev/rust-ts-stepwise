// A link to a place of the manual (see Manual in specs.md): the place, its address, and the tab of
// the browser that shows it when a level or the sandbox opens it. Every link to the manual reads
// them here, those of its own text as those of the other screens.

/** A place of the manual that a link leads to: a section, by its name, and an anchor in it. */
export interface ManualPlace {
	/** The name of the section, as its address writes it: `commands`. */
	readonly section: string;
	/** The anchor of a part or of an entry, as the address writes it after `#`: `forward`. */
	readonly anchor?: string;
}

/**
 * The tab of the browser that shows the manual when a level or the sandbox opens it: always the
 * same one, so that the code and the map stay open in their own tab. A link to it keeps
 * `window.opener`, never `rel="noopener"`: the way back of the manual reads the page of the tab
 * that opened it (way-back.ts).
 */
export const MANUAL_TAB = 'stepwise-manual';

/**
 * The address of `place`, as what follows the root of the website; the start of the manual, its
 * first section, for no place.
 */
export function manualPath(place?: ManualPlace): 'manual' | `manual/${string}` {
	return place === undefined ? 'manual' : `manual/${writtenPlace(place)}`;
}

/** A place as the address of the manual writes it after `/manual/`: `loops`, `loops#while`. */
export function writtenPlace({ section, anchor }: ManualPlace): string {
	return anchor === undefined ? section : `${section}#${anchor}`;
}

/**
 * Whether a button of the mouse opens a link: the main one, which the keyboard counts as, or the
 * middle one, which opens it in a tab and which a browser tells by `auxclick`, never by `click`.
 * The right one, told by `auxclick` too, opens the menu of the browser.
 */
export function opensLink(button: number): boolean {
	return button === 0 || button === 1;
}

/**
 * The place written as the address of the manual writes it (`writtenPlace`), as a level file names
 * it: `loops`, `loops#while`. The core has checked its form; the tests, that it exists.
 */
export function placeOf(written: string): ManualPlace {
	const at = written.indexOf('#');
	return at < 0
		? { section: written }
		: { section: written.slice(0, at), anchor: written.slice(at + 1) };
}

/**
 * The place of the manual that the address `href` leads to, as a link of the manual writes it
 * (`/manual/loops#while`), the manual being at the address `root` (`/manual`, under the path of the
 * website), both in full: what a link of the drawer of the level screen opens in the drawer.
 * Nothing for another page, nor for `root` alone, which names no section.
 */
export function placeOfAddress(href: string, root: string): ManualPlace | undefined {
	const to = new URL(href);
	const manual = new URL(root);
	const start = `${manual.pathname}/`;
	if (to.origin !== manual.origin || !to.pathname.startsWith(start)) return undefined;
	const section = to.pathname.slice(start.length);
	const anchor = decodeURIComponent(to.hash.slice(1));
	if (section === '' || section.includes('/')) return undefined;
	return anchor === '' ? { section } : { section, anchor };
}
