// Enter held down, on a button that must act once: the browser presses a button again at each repeat
// of Enter. Space presses once by itself, as it is let go.

import type { KeyPress } from './release-enter.ts';

/** Leaves the repeats of Enter without effect: for the `onkeydown` of a button. */
export function ignoreHeldEnter(event: KeyPress): void {
	if (event.repeat && event.key === 'Enter') event.preventDefault();
}
