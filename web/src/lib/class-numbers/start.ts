// What the card of the page says before the numbers of a class (see Numbers of the class in
// specs.md): it asks for the files, then says how many journals it holds, why others are left out,
// and what to do next.

import { type ClassFiles, FEWEST_JOURNALS } from './class-files.ts';

/** Where the page stands: no file yet; not one journal; too few for a class; or ready. */
export type Start = 'waiting' | 'none' | 'few' | 'ready';

/** Where the page stands with these files. */
export function startOf({ journals, leftOut }: ClassFiles): Start {
	if (journals.length >= FEWEST_JOURNALS) return 'ready';
	if (journals.length > 0) return 'few';
	return leftOut.length > 0 ? 'none' : 'waiting';
}
