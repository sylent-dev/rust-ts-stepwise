// What the drawer of the manual shows on the level screen (see Manual in specs.md), and what takes
// the keyboard as it shows it: the level screen holds it, the drawer draws it (manual-drawer.svelte).

import type { ManualPlace } from './manual-link.ts';

/**
 * What takes the keyboard as the drawer shows a place: its text, which the arrows scroll (F1 on a
 * word, a link followed with the keyboard); its search (F1 on no word); or nothing, the keyboard
 * staying where it is (a link followed with the mouse).
 */
export type DrawerKeys = 'text' | 'search' | 'none';

/** A place shown in the drawer: a new one each time it shows one, which the drawer follows. */
export interface DrawerView {
	readonly place: ManualPlace;
	readonly keys: DrawerKeys;
}
