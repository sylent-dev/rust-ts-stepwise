// What the tests of the progress share. Used by the tests alone.

import type { LevelProgress } from './progress.ts';

/** How the hint of a level goes: its tries, whether it was offered, and shown. */
export type HintProgress = Partial<Pick<LevelProgress, 'tries' | 'hintOffered' | 'hintShown'>>;

/**
 * The progress of a level whose maps, by their numbers, passed with these codes, whose goal has
 * opened by itself or not, and whose hint goes as `hint` says: never tried by default.
 */
export function level(
	passed: Record<number, string>,
	done = false,
	goalSeen = false,
	hint: HintProgress = {}
): LevelProgress {
	return {
		done,
		passed: new Map(Object.entries(passed).map(([map, code]) => [Number(map), code])),
		goalSeen,
		tries: 0,
		hintOffered: false,
		hintShown: false,
		...hint
	};
}
