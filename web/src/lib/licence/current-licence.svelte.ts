// The licence of the learner in this browser (see saved-licence.ts): read when the application
// starts, saved as it is earned and at each letter of its name, cleared with the progress by **Clear
// all progress** (see Settings in specs.md). It is held here while the page is open, so that a
// browser that refuses to save still keeps it until the tab closes, and it follows what another tab
// saves or clears.

import type { LevelEntry } from '#lib/levels/levels.ts';
import type { Progress } from '#lib/progress/progress.ts';
import { store } from '#lib/storage/browser-store.svelte.ts';
import { earnedLicence, type Licence } from './licence.ts';
import { forgetLicence, loadLicence, saveLicence } from './saved-licence.ts';

let current = $state.raw<Licence | undefined>(loadLicence(store));

/** The licence of the learner; nothing until they have earned it. It follows it as it changes. */
export function currentLicence(): Licence | undefined {
	return current;
}

/**
 * Gives the learner their licence, the first time that every level of `levels` is done, and saves
 * it: a screen that knows the levels calls it each time the progress changes. A licence that they
 * have already stays as it is, one that another tab has just saved too.
 */
export function earnLicence(levels: readonly LevelEntry[], progress: Progress): void {
	if (current) return;
	const earned = earnedLicence(levels, progress, new Date());
	if (!earned) return;
	const saved = loadLicence(store);
	current = saved ?? earned;
	if (!saved) saveLicence(store, earned);
}

/** Writes a name on the licence, as the learner types it, and saves it. */
export function nameLicence(name: string): void {
	if (!current) return;
	current = { ...current, name };
	saveLicence(store, current);
}

/** Clears the licence, with its name (**Clear all progress**). */
export function clearLicence(): void {
	forgetLicence(store);
	current = undefined;
}

/** Takes the licence as the browser holds it now: another tab has just saved or cleared it. */
export function followSavedLicence(): void {
	current = loadLicence(store);
}
