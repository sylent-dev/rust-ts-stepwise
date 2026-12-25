// What the path of the home screen shows of each level (see Home screen in specs.md): the state of
// its stone, the squares of its maps that have passed, whether its chapter is done, how far the
// path is painted, the level chosen as the screen opens, and the number of a chapter on its band. Without a page, so that
// each case is tested; the path draws them (home-path.svelte).

import { mapNumbers } from '#lib/levels/level-maps.ts';
import {
	isOpen,
	mapsPassedWith,
	progressOf,
	type LevelProgress,
	type Progress
} from '#lib/progress/progress.ts';

/** A stone filled when its level is done, bold when it is open, flat slate when it is locked. */
export type StoneState = 'done' | 'open' | 'locked';

/**
 * The state of the stone of the level numbered `number`, from 1, among `levels`, the stable names
 * of the levels in their order.
 */
export function stoneState(
	progress: Progress,
	levels: readonly string[],
	number: number
): StoneState {
	const name = levels[number - 1];
	if (name !== undefined && progressOf(progress, name).done) return 'done';
	return isOpen(progress, levels, number) ? 'open' : 'locked';
}

/**
 * The maps of a level of `count` maps whose squares are teal, by their numbers: every one of a
 * level done, even once its code has changed; of a level not done, those that `code`, the code
 * it opens on, has passed, as its tabs on the level screen.
 */
export function squaresPassed(
	level: LevelProgress,
	code: string,
	count: number
): ReadonlySet<number> {
	return level.done ? new Set(mapNumbers(count)) : mapsPassedWith(level, code);
}

/**
 * Whether every one of these levels is done, by their stable names: those of a chapter, whose
 * number on its band takes the amber of the path, or all of them, whose path is painted up to the
 * licence.
 */
export function everyDone(progress: Progress, levels: readonly string[]): boolean {
	return levels.every((name) => progressOf(progress, name).done);
}

/**
 * How many places of the path its paint reaches, a ghost after them: the stones up to the last
 * level open, and the licence too once every level is done.
 */
export function paintedPlaces(progress: Progress, levels: readonly string[]): number {
	return everyDone(progress, levels) ? levels.length + 1 : lastOpen(progress, levels);
}

/** The last level open: the first level, at least, which is always open. */
function lastOpen(progress: Progress, levels: readonly string[]): number {
	for (let number = levels.length; number > 1; number -= 1) {
		if (isOpen(progress, levels, number)) return number;
	}
	return 1;
}

/**
 * The level chosen as the screen opens: the last level open that isn't done, so that a learner
 * whose teacher gave the code of a level goes on from it, and one behind whom a later version
 * added a level goes on where they were (decided on 2026-12-08, over the first level not done,
 * the same level until a code opens one); the last level once every level is done (the owner,
 * 2026-12-06).
 */
export function firstChosen(progress: Progress, levels: readonly string[]): number {
	for (let number = levels.length; number >= 1; number -= 1) {
		if (stoneState(progress, levels, number) === 'open') return number;
	}
	return Math.max(levels.length, 1);
}

/** The figures of the Roman numerals, from the largest. */
const ROMAN: readonly (readonly [number, string])[] = [
	[1000, 'M'],
	[900, 'CM'],
	[500, 'D'],
	[400, 'CD'],
	[100, 'C'],
	[90, 'XC'],
	[50, 'L'],
	[40, 'XL'],
	[10, 'X'],
	[9, 'IX'],
	[5, 'V'],
	[4, 'IV'],
	[1, 'I']
];

/**
 * A number from 1 in Roman numerals, as the band of a chapter writes it: *"CHAPTER IV"*. Its
 * figures are the same in every language, so they are no message.
 */
export function romanNumeral(number: number): string {
	let left = number;
	let text = '';
	for (const [value, figures] of ROMAN) {
		while (left >= value) {
			left -= value;
			text += figures;
		}
	}
	return text;
}
