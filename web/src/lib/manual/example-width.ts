// How wide the code of an example of the manual is, which says whether its map stands beside it
// or under it in a narrow window (see Manual in specs.md). The sizes of the page are those of its
// styles, written again here in pixels: the tests in a browser hold that no line is cut.

import { EXAMPLE_CELL } from './example-cell.ts';
import type { Example } from './manual-section.ts';

/** The width of a character of the code, Source Code Pro at 14 pixels (`--size-code`). */
const CHARACTER = 8;

/** The margin of the code on each side of its lines, and between a number and its line. */
const CODE_MARGIN = 12;

/**
 * The width of the room of the cross of an error while running, as on the mock-up: a pixel wider
 * than the cross (`CROSS`, in `example-code.svelte`, which draws both), tuned by eye.
 */
export const CROSS_ROOM = 12;

/**
 * The narrowest room of an example that keeps its map beside its code: in an entry whose name is
 * in the margin, the text of 840 pixels at most, less its margins of 40, the margin of 190 and its
 * gap of 16; narrower than the 560 of a text of 640 without its margins, where the name is above.
 */
const NARROWEST_BESIDE = 840 - 2 * 40 - 190 - 16;

/** The width of the map of an example: five cells. */
const MAP = 5 * EXAMPLE_CELL;

/**
 * The longest line, in characters, that the code of an example holds beside its map wherever it
 * stays there, down to a text of 640 pixels: a wider one puts its map under its code from a text
 * of 840.
 */
export const BESIDE_MAP_CHARACTERS = Math.floor(
	(NARROWEST_BESIDE - MAP - 2 * CODE_MARGIN) / CHARACTER
);

/** The room, in characters, of the number of a line, two figures, and of its gap. */
const NUMBER_CHARACTERS = Math.ceil((2 * CHARACTER + CODE_MARGIN) / CHARACTER);

/** The room, in characters, of the cross of an error while running. */
const CROSS_CHARACTERS = Math.ceil(CROSS_ROOM / CHARACTER);

/**
 * How wide the code of an example is, in characters: its longest line, a tab as wide as four
 * spaces, and the room of the numbers of an example with an error, and of the cross of one that
 * stops on it.
 */
export function exampleWidth(code: string, end: Example['end']): number {
	const longest = Math.max(...code.split('\n').map((line) => line.replaceAll('\t', '    ').length));
	const numbers = end === 'refused' || end === 'fails' ? NUMBER_CHARACTERS : 0;
	const cross = end === 'fails' ? CROSS_CHARACTERS : 0;
	return longest + numbers + cross;
}
