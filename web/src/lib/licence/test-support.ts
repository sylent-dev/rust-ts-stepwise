// What the tests of the licence share. Used by the tests alone.

import type { Licence } from './licence.ts';

/** A licence earned on 21 January 2027, with this name: none by default. */
export function licenceOf(name = ''): Licence {
	return { earned: { year: '2027', month: '01', day: '21' }, levels: 70, chapters: 11, name };
}
