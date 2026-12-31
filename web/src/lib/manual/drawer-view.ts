// What the drawer of the manual shows on the level screen (see Manual in specs.md), and what takes
// the keyboard as it shows it: the level screen holds it, the drawer draws it (manual-drawer.svelte).

import type { ManualPlace } from './manual-link.ts';

/**
 * What takes the keyboard as the drawer shows a place: its text, which the arrows scroll (F1 on a
 * word, a link or a result followed in the drawer); its search (F1 on no word); or the code, which
 * keeps it (Ctrl+click on a word).
 */
export type DrawerKeys = 'text' | 'search' | 'code';

/** A block of the drawer that the keyboard goes to: its search, its list of the sections. */
export interface KeyboardStop {
	focus: () => void;
}

/**
 * What the drawer shows: a new one each time it shows a place, which the drawer follows. Its
 * place, or none as long as nothing has been read: the list of the sections alone. The list shows
 * whole, over that place, while its search takes the keyboard.
 */
export type DrawerView =
	| { readonly place: ManualPlace; readonly keys: DrawerKeys }
	| { readonly place: undefined; readonly keys: 'search' };

/**
 * What F1 shows: the place of the word at the cursor, `place`, its text taking the keyboard; for
 * no word, the search and the whole list, over the place that the drawer showed `last`, if any.
 */
export function lookedUp(place: ManualPlace | undefined, last: DrawerView | undefined): DrawerView {
	if (place) return { place, keys: 'text' };
	return { place: last?.place, keys: 'search' };
}

/**
 * Whether F1 closes the drawer, open on `shown`, as it opened it: `place` is the place of the word
 * at the cursor of the code, none when the code hasn't the keyboard or when the cursor is on no
 * word of the language. A learner back in the code, on a word of another entry, looks this one up
 * instead; two words of one entry (`+` and `%`) are the same place, which the drawer shows already.
 */
export function closesDrawer(place: ManualPlace | undefined, shown: DrawerView): boolean {
	if (!place) return true;
	return place.section === shown.place?.section && place.anchor === shown.place.anchor;
}
