// What the drawer of the manual shows on the level screen (see Manual in specs.md), and what takes
// the keyboard as it shows it: the level screen holds it, the drawer draws it (manual-drawer.svelte).

import { SECTION_NAMES } from './manual.ts';
import type { ManualPlace } from './manual-link.ts';

/**
 * What takes the keyboard as the drawer shows a place: its text, which the arrows scroll (F1 on a
 * word, a link or a result followed in the drawer); its search (F1 on no word); or the code, which
 * keeps it (Ctrl+click on a word).
 */
export type DrawerKeys = 'text' | 'search' | 'code';

/** A place shown in the drawer: a new one each time it shows one, which the drawer follows. */
export interface DrawerView {
	readonly place: ManualPlace;
	readonly keys: DrawerKeys;
}

/**
 * What F1 shows: the place of the word at the cursor, `place`, its text taking the keyboard; for
 * no word, the search, at the place that the drawer showed `last`, or else at the start of the
 * manual.
 */
export function lookedUp(place: ManualPlace | undefined, last: DrawerView | undefined): DrawerView {
	if (place) return { place, keys: 'text' };
	return { place: last?.place ?? { section: SECTION_NAMES[0] }, keys: 'search' };
}

/**
 * Whether F1 closes the drawer, open on `shown`, as it opened it: `place` is the place of the word
 * at the cursor of the code, none when the code hasn't the keyboard or when the cursor is on no
 * word of the language. A learner back in the code, on a word of another entry, looks this one up
 * instead; two words of one entry (`+` and `%`) are the same place, which the drawer shows already.
 */
export function closesDrawer(place: ManualPlace | undefined, shown: DrawerView): boolean {
	if (!place) return true;
	return place.section === shown.place.section && place.anchor === shown.place.anchor;
}
