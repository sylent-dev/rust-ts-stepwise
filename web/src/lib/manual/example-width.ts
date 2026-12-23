// How wide the code of an example of the manual is, which says whether its map stands beside it
// or under it in a narrow window (see Manual in specs.md). The sizes of the page are those of its
// styles, written again here in pixels: the tests in a browser hold that no line is cut.

import { EXAMPLE_CELL } from './example-cell.ts';
import type { Example } from './manual-section.ts';

/**
 * The width of a character of the code, Source Code Pro at 14 pixels (`--size-code`): six tenths
 * of its size, as Firefox, Safari and Chrome draw it on most computers. Chrome on Linux may round
 * it down to 8, which leaves a line more room.
 */
const CHARACTER = 8.4;

/** The margin of the code on each side of its lines, and between a number and its line. */
const CODE_MARGIN = 12;

/**
 * The width of the room of the cross of an error while running, as on the mock-up: a pixel wider
 * than the cross (`CROSS`, in `example-code.svelte`, which draws both), tuned by eye.
 */
export const CROSS_ROOM = 12;

/**
 * The narrowest room of an example that keeps its map beside its code: in an entry whose name is
 * in the margin, the text of 840 pixels at most, less its margins of 40, the margin of 194 and its
 * gap of 8; narrower than the 560 of a text of 640 without its margins, where the name is above.
 */
const NARROWEST_BESIDE = 840 - 2 * 40 - 194 - 8;

/** The width of the map of an example: five cells. */
const MAP = 5 * EXAMPLE_CELL;

/**
 * The widest code that an example holds beside its map wherever it stays there, down to a text of
 * 640 pixels: a wider one puts its map under its code from a text of 840.
 */
const BESIDE_MAP = NARROWEST_BESIDE - MAP - 2 * CODE_MARGIN;

/** The room of the number of a line, two figures, and of its gap. */
const NUMBER_ROOM = 2 * CHARACTER + CODE_MARGIN;

/**
 * Whether the code of an example is too wide to stand beside its map in the narrowest text that
 * keeps them so: its longest line, a tab as wide as four spaces, and the room of the numbers of an
 * example with an error, and of the cross of one that stops on it.
 */
export function isLong(code: string, end: Example['end']): boolean {
	const longest = Math.max(...code.split('\n').map((line) => line.replaceAll('\t', '    ').length));
	const numbers = end === 'refused' || end === 'fails' ? NUMBER_ROOM : 0;
	const cross = end === 'fails' ? CROSS_ROOM : 0;
	return longest * CHARACTER + numbers + cross > BESIDE_MAP;
}
