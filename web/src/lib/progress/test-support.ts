// What the tests of the progress share. Used by the tests alone.

import type { LevelProgress } from './progress.ts';

/**
 * How the hint of a level goes, its tries, whether it was offered, and shown, whether its legend
 * was seen, and whether its code has opened it.
 */
type MoreProgress = Partial<
	Pick<LevelProgress, 'tries' | 'hintOffered' | 'hintShown' | 'legendSeen' | 'openedByCode'>
>;

/**
 * The progress of a level whose maps, by their numbers, passed with these codes, whose goal has
 * opened by itself or not, and whose hint, legend and code go as `more` says: never tried by
 * default, its legend not seen, not opened by its code.
 */
export function level(
	passed: Record<number, string>,
	done = false,
	goalSeen = false,
	more: MoreProgress = {}
): LevelProgress {
	return {
		done,
		passed: new Map(Object.entries(passed).map(([map, code]) => [Number(map), code])),
		goalSeen,
		tries: 0,
		hintOffered: false,
		hintShown: false,
		legendSeen: false,
		openedByCode: false,
		...more
	};
}
