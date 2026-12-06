// What the tests of the progress share. Used by the tests alone.

import type { LevelProgress } from './progress.ts';

/**
 * How the hint of a level goes, its tries, whether it was offered, and shown, and whether its
 * legend was seen.
 */
type MoreProgress = Partial<
	Pick<LevelProgress, 'tries' | 'hintOffered' | 'hintShown' | 'legendSeen'>
>;

/**
 * The progress of a level whose maps, by their numbers, passed with these codes, whose goal has
 * opened by itself or not, and whose hint and legend go as `more` says: never tried by default,
 * its legend not seen.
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
		...more
	};
}
