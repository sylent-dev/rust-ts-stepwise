// How wide the code of an example of the manual is, which says whether its map stands beside it
// or under it in a narrow window (see Manual in specs.md).

import type { Example } from './manual-section.ts';

/**
 * The longest line, in characters, that the code of an example holds beside its map in the
 * narrowest text that keeps them side by side, 640 pixels: 560 without its margins, less a map of
 * five cells of 48, less the margins of 12 of the code, at 8 pixels a character, leave 37; one
 * less for an entry, whose name in the margin leaves 554 pixels at most. As the tests in a browser
 * hold.
 */
export const BESIDE_MAP_CHARACTERS = 36;

/** The room, in characters, of the number of a line and of its gap of 12 pixels. */
const NUMBER_ROOM = 4;

/** The room, in characters, of the cross of an error while running, 12 pixels. */
const CROSS_ROOM = 2;

/**
 * How wide the code of an example is, in characters: its longest line, a tab as wide as four
 * spaces, and the room of the numbers of an example with an error, and of the cross of one that
 * stops on it.
 */
export function exampleWidth(code: string, end: Example['end']): number {
	const longest = Math.max(...code.split('\n').map((line) => line.replaceAll('\t', '    ').length));
	const numbers = end === 'refused' || end === 'fails' ? NUMBER_ROOM : 0;
	const cross = end === 'fails' ? CROSS_ROOM : 0;
	return longest + numbers + cross;
}
