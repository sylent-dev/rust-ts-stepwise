// The robot driving licence of the learner (see Robot driving licence in specs.md): the reward of
// the whole game, earned once every level is done, whatever their order, and kept from then on,
// even once a later version adds levels: so it keeps the counts of the levels and of the chapters
// of the day it was earned. Nothing here knows how it is saved (saved-licence.ts), written in a
// language (card-texts.ts) nor drawn (card-drawing.ts).

import type { Day } from '#lib/day.ts';
import type { LevelEntry } from '#lib/levels/levels.ts';
import { levelsDone, type Progress } from '#lib/progress/progress.ts';

/** The licence that a learner has earned. */
export interface Licence {
	/** The day it was earned, on the clock of the learner. */
	readonly earned: Day;
	/** How many levels the game had that day, all done. */
	readonly levels: number;
	/** How many chapters it had. */
	readonly chapters: number;
	/** The name written on it, as the learner typed it; empty without one. */
	readonly name: string;
}

/** The longest name that the licence takes, in characters: it stays large on the card. */
export const LONGEST_NAME = 25;

/**
 * The licence that the learner earns now, without a name yet, when every level of `levels` is done;
 * nothing otherwise.
 */
export function earnedLicence(
	levels: readonly Pick<LevelEntry, 'name' | 'chapter'>[],
	progress: Progress,
	now = new Date()
): Licence | undefined {
	const names = levels.map(({ name }) => name);
	const { done, total } = levelsDone(progress, names);
	if (total === 0 || done < total) return undefined;
	const chapters = new Set(levels.map(({ chapter }) => chapter));
	return { earned: dayOf(now), levels: total, chapters: chapters.size, name: '' };
}

/** The day of a moment on the clock of the learner, never the one of another time zone. */
function dayOf(now: Date): Day {
	return {
		year: String(now.getFullYear()).padStart(4, '0'),
		month: String(now.getMonth() + 1).padStart(2, '0'),
		day: String(now.getDate()).padStart(2, '0')
	};
}
