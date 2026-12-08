// The progress of the learner through the levels (see Levels and progression in specs.md): for each
// level, the code that passed each of its maps, whether it is done, every map passed with the same
// code, whether the bubble of its goal has opened by itself, once, and how its hint goes: the tries
// that earn it, the offer of the robot, made once, and the hint once asked (see Level screen), and
// whether its legend has been seen, which takes the dot off its button (see Map), and whether its
// code has opened it, and every level before it (see Level codes). A tab of
// a map is teal while the code is the very text that passed it, so that undoing back to that text
// brings the teal back (decided on 2026-11-25). A level done stays done, whatever its code becomes.
// Nothing here knows how it is saved (saved-progress.ts).

import { mapNumbers } from '#lib/levels/level-maps.ts';

/** What the learner has done in a level. */
export interface LevelProgress {
	/** Whether the level is done: every map passed with the same code. It stays so. */
	readonly done: boolean;
	/** The code that passed each map, by the number of the map, from 1, as its tab names it. */
	readonly passed: ReadonlyMap<number, string>;
	/**
	 * Whether the bubble of its goal has opened by itself, the first time the learner opened the
	 * level: it never does again.
	 */
	readonly goalSeen: boolean;
	/**
	 * The tries of the learner: each program that **Run** started from its beginning, whatever it
	 * gave, a program that the checks refused included. **Step** starts none.
	 */
	readonly tries: number;
	/** Whether the robot has offered the hint: it never does again. */
	readonly hintOffered: boolean;
	/** Whether the learner has asked for the hint: it stays shown in the bubble of the goal. */
	readonly hintShown: boolean;
	/**
	 * Whether the legend of the map has opened, which marks the elements that the level shows first:
	 * its button no longer carries its dot.
	 */
	readonly legendSeen: boolean;
	/**
	 * Whether the learner has entered its code, which opens it and every level before it, without
	 * marking them done: only this level keeps it, so that a level added later before it opens too.
	 */
	readonly openedByCode: boolean;
}

/**
 * The progress of the levels, by their stable names; a level that the learner hasn't opened yet
 * isn't there. A level there may be at its start still: its goal has shown, and no map has passed.
 */
export type Progress = ReadonlyMap<string, LevelProgress>;

/** The progress of a browser that has never opened a level, or once it is cleared. */
export const NO_PROGRESS: Progress = new Map();

/**
 * The progress of a level that no map has passed yet, whose goal and legend haven't shown, never
 * tried, never opened by its code.
 */
export const NOT_STARTED: LevelProgress = {
	done: false,
	passed: new Map(),
	goalSeen: false,
	tries: 0,
	hintOffered: false,
	hintShown: false,
	legendSeen: false,
	openedByCode: false
};

/** The progress of a level, by its stable name. */
export function progressOf(progress: Progress, level: string): LevelProgress {
	return progress.get(level) ?? NOT_STARTED;
}

/** The progress with the one of a level in place of what it held. */
export function withLevel(progress: Progress, level: string, kept: LevelProgress): Progress {
	return new Map([...progress, [level, kept]]);
}

/** A level once the legend of its map has opened. */
export function seeLegend(level: LevelProgress): LevelProgress {
	return { ...level, legendSeen: true };
}

/** A level once the learner has entered its code: it is open, and every level before it. */
export function openByCode(level: LevelProgress): LevelProgress {
	return { ...level, openedByCode: true };
}

/** A level once the bubble of its goal has opened by itself. */
export function seeGoal(level: LevelProgress): LevelProgress {
	return { ...level, goalSeen: true };
}

/** A level once **Run** has started a program from its beginning: one try more. */
export function addTry(level: LevelProgress): LevelProgress {
	return { ...level, tries: level.tries + 1 };
}

/**
 * The tries that a level gives without a hint: the robot offers it at the end of the next one
 * that fails (decided on 2026-12-01).
 */
const TRIES_WITHOUT_HINT = 2;

/**
 * Whether the robot offers the hint of a level, at the end of a try that has failed: an error, a
 * goal not met, or a program that the checks refused, never a map passed. From the third try, once,
 * and never on a level done, which shows its hint at once.
 */
export function offersHint(level: LevelProgress): boolean {
	return !level.done && !level.hintOffered && level.tries > TRIES_WITHOUT_HINT;
}

/** A level once the robot has offered its hint: it never does again. */
export function offerHint(level: LevelProgress): LevelProgress {
	return { ...level, hintOffered: true };
}

/**
 * Whether the learner may ask for the hint of a level, its button **Show hint** in the bubble of
 * the goal: once the robot has offered it, whatever the learner answered, or once the level is
 * done.
 */
export function hintEarned(level: LevelProgress): boolean {
	return level.done || level.hintOffered;
}

/** A level once the learner has asked for its hint: it stays shown. */
export function showHint(level: LevelProgress): LevelProgress {
	return { ...level, hintShown: true };
}

/** The maps of a level that `code` has passed, by their numbers. */
export function mapsPassedWith(level: LevelProgress, code: string): ReadonlySet<number> {
	return new Set([...level.passed].filter(([, passedBy]) => passedBy === code).map(([map]) => map));
}

/** Whether `code` has passed every map of a level of `count` maps: the level is done with it. */
export function passedEvery(level: LevelProgress, code: string, count: number): boolean {
	return mapToTry(mapsPassedWith(level, code), count) === undefined;
}

/**
 * A level once `code` has passed its map numbered `map`, of `count`: the code is kept for that map,
 * in place of the one that passed it before, and the level is done once every map has passed with
 * that code.
 */
export function passMap(
	level: LevelProgress,
	map: number,
	code: string,
	count: number
): LevelProgress {
	const next = { ...level, passed: new Map(level.passed).set(map, code) };
	return { ...next, done: next.done || passedEvery(next, code, count) };
}

/**
 * The map to try next, among the `count` of a level: the first that isn't in `passed`; nothing
 * once every map is.
 */
export function mapToTry(passed: ReadonlySet<number>, count: number): number | undefined {
	return mapNumbers(count).find((map) => !passed.has(map));
}

/**
 * Whether the level numbered `number`, from 1, among `levels`, the stable names of the levels in
 * their order, is open: the first, a level done, a level whose level before it is done, or a
 * level whose code, or the code of a level after it, the learner has entered. A level added later
 * after a level done is so open, and the learner goes on where they were (decided on 2026-11-28).
 * Not a level of the list: never.
 */
export function isOpen(progress: Progress, levels: readonly string[], number: number): boolean {
	const name = levels[number - 1];
	if (name === undefined) return false;
	if (number === 1 || progressOf(progress, name).done) return true;
	const before = levels[number - 2];
	if (before !== undefined && progressOf(progress, before).done) return true;
	return levels.slice(number - 1).some((later) => progressOf(progress, later).openedByCode);
}

/**
 * The level to play before the level numbered `number`, which is locked: the last level open
 * before it, which isn't done, since the one after it would be open. Nothing for a level that is
 * open, or not of the list.
 */
export function levelToPlay(
	progress: Progress,
	levels: readonly string[],
	number: number
): number | undefined {
	if (number < 1 || number > levels.length || isOpen(progress, levels, number)) return undefined;
	for (let before = number - 1; before >= 1; before -= 1) {
		if (isOpen(progress, levels, before)) return before;
	}
	return undefined;
}

/**
 * Whether the learner has opened a level, which the title screen tells by **Continue** in place of
 * **Play**: a level opened keeps its progress, even before any map passes; the settings alone
 * don't count.
 */
export function openedALevel(progress: Progress): boolean {
	return progress.size > 0;
}

/** The levels done among the levels of the game, and how many there are. */
export interface LevelsDone {
	readonly done: number;
	readonly total: number;
}

/** The levels done among `levels`, the stable names of the levels, and how many there are. */
export function levelsDone(progress: Progress, levels: readonly string[]): LevelsDone {
	const done = levels.filter((name) => progressOf(progress, name).done).length;
	return { done, total: levels.length };
}
