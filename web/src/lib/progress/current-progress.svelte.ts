// The progress of the learner in this browser (see saved-progress.ts): read when the application
// starts, saved as each map passes, as the goal of a level opens by itself, at each try, as the
// hint is offered and asked, as the legend of a level is first seen, and as the code of a level
// opens it; cleared with the code of the levels by **Clear all progress** (see Settings in
// specs.md). It is held here while the page is open, so that a browser that refuses to save still
// keeps it until the tab closes (see Error handling in specs.md), and it follows what another tab
// saves or clears.

import { restoreCodeBut } from '#lib/code/current-code.ts';
import { SANDBOX } from '#lib/levels/sandbox.ts';
import { clearLicence } from '#lib/licence/current-licence.svelte.ts';
import { store } from '#lib/storage/browser-store.svelte.ts';
import {
	addTry,
	offerHint,
	openByCode,
	passMap,
	progressOf,
	seeGoal,
	seeLegend,
	showHint,
	withLevel,
	NO_PROGRESS,
	type LevelProgress,
	type Progress
} from './progress.ts';
import { clearProgress, loadProgress, saveLevelProgress } from './saved-progress.ts';

let current = $state.raw<Progress>(loadProgress(store));

/** The progress of every level. It follows the progress as it changes. */
export function currentProgress(): Progress {
	return current;
}

/** The progress of a level, by its stable name. It follows the progress as it changes. */
export function levelProgress(level: string): LevelProgress {
	return progressOf(current, level);
}

/**
 * Keeps that `code` has passed the map numbered `map` of a level of `count` maps, and saves it:
 * the progress of the level afterwards.
 */
export function keepPass(level: string, map: number, code: string, count: number): LevelProgress {
	return keep(level, (kept) => passMap(kept, map, code, count));
}

/** Keeps that the bubble of the goal of a level has opened by itself, and saves it. */
export function keepGoalSeen(level: string): void {
	keep(level, seeGoal);
}

/** Keeps that the legend of the map of a level has opened, and saves it. */
export function keepLegendSeen(level: string): void {
	keep(level, seeLegend);
}

/** Keeps that the learner has entered the code of a level, which opens it, and saves it. */
export function keepOpenedByCode(level: string): void {
	keep(level, openByCode);
}

/** Keeps a try more of a level, and saves it. */
export function keepTry(level: string): void {
	keep(level, addTry);
}

/** Keeps that the robot has offered the hint of a level, and saves it. */
export function keepHintOffered(level: string): void {
	keep(level, offerHint);
}

/** Keeps that the learner has asked for the hint of a level, and saves it. */
export function keepHintShown(level: string): void {
	keep(level, showHint);
}

/** Keeps the progress of a level once `change` has changed it, and saves it: what it is now. */
function keep(level: string, change: (kept: LevelProgress) => LevelProgress): LevelProgress {
	const changed = change(progressOf(current, level));
	current = withLevel(current, level, changed);
	saveLevelProgress(store, level, changed);
	return changed;
}

/** Takes the progress as the browser holds it now: another tab has just saved it. */
export function followSavedProgress(): void {
	current = loadProgress(store);
}

/**
 * What a screen does once every level is back to its first state: `here` when this tab has
 * cleared them, rather than another one.
 */
export type OnCleared = (here: boolean) => void;

/** The screens that follow the clearing of the progress: not a state, since nothing shows it. */
let clearedListeners: readonly OnCleared[] = [];

/**
 * Calls `listener` each time every level goes back to its first state, here or in another tab,
 * once the progress is cleared: at once, before the screens are drawn again, in no given order,
 * and maybe more than once for a clearing made in another tab, once for each key that it removed
 * (see `clearedBy` in saved-progress.ts). So a listener does the same when it is called twice, and
 * never draws the screen at once (`flushSync`): the route of a level that the clearing locks
 * counts on it, to lead to the home screen before the message of a level locked is drawn. What it
 * gives stops that.
 */
export function onCleared(listener: OnCleared): () => void {
	clearedListeners = [...clearedListeners, listener];
	return () => {
		clearedListeners = clearedListeners.filter((other) => other !== listener);
	};
}

/**
 * Puts every level back in its first state (**Clear all progress**): its progress and its code are
 * cleared, the code of the sandbox kept, which isn't progress, and the licence with its name; the
 * screens follow.
 */
export function clearAllProgress(): void {
	clearProgress(store);
	restoreCodeBut(SANDBOX);
	clearLicence();
	current = NO_PROGRESS;
	for (const listener of clearedListeners) listener(true);
}

/** Takes the progress as the browser holds it now that another tab has cleared it; the screens follow. */
export function followClearing(): void {
	current = loadProgress(store);
	for (const listener of clearedListeners) listener(false);
}
