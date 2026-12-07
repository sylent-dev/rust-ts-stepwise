// The levels as the home screen draws them: each with how many maps it has, a square under its
// stone for each, the code it starts with, which tells the maps that its code has passed while
// the learner hasn't changed it, and the text of its file, from which the panel draws its maps.
// Read from their files by the core, as the level screen reads one.

import { Level } from '#lib/core/core.ts';
import type { LevelEntry } from '#lib/levels/levels.ts';

/** A level of the path. */
export interface PathLevel extends LevelEntry {
	/** How many maps it has, from one to three. */
	readonly mapCount: number;
	/** The code the learner starts with. */
	readonly startingCode: string;
	/** The text of its file, which the core reads again for the scene of the panel. */
	readonly text: string;
}

/**
 * Reads the file of each level, once the core has loaded: a file that can't load or isn't valid
 * fails it, and the page says so.
 */
export function readPathLevels(levels: readonly LevelEntry[]): Promise<PathLevel[]> {
	return Promise.all(
		levels.map(async (entry) => {
			const text = await entry.file();
			using level = new Level(text);
			return { ...entry, mapCount: level.mapCount(), startingCode: level.startingCode(), text };
		})
	);
}
