// The licence as a browser keeps it (see Local files in specs.md): under one name, its fields beside
// the version of their shape:
// `{"earned":"2027-01-21","levels":70,"chapters":11,"name":"Camille","version":1}`. Without its day
// or its counts, there is no licence: a learner who has done every level earns it again. A name
// that can't be read is none. The photo is never saved.

import type { Day } from '#lib/day.ts';
import { keyOf, type Store } from '#lib/storage/store.ts';
import { LONGEST_NAME, type Licence } from './licence.ts';

/** The name the licence is saved under. */
const NAME = 'licence';

/** The version of the shape of what is saved. */
const VERSION = 1;

/** The key of `localStorage` that holds the licence: another tab that saves or clears it changes it. */
export const LICENCE_KEY = keyOf(NAME);

/** A day as it is saved: `2027-01-21`. */
const SAVED_DAY = /^(\d{4})-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;

/** The day saved; nothing when it can't be read. */
function dayFrom(saved: unknown): Day | undefined {
	const parts = typeof saved === 'string' ? SAVED_DAY.exec(saved) : undefined;
	const [, year, month, day] = parts ?? [];
	if (year === undefined || month === undefined || day === undefined) return undefined;
	return { year, month, day };
}

/** Whether a value saved is a count of levels or of chapters: a whole number from 1. */
function isCount(saved: unknown): saved is number {
	return typeof saved === 'number' && Number.isSafeInteger(saved) && saved > 0;
}

/**
 * The name saved, no longer than the field takes: a value changed by hand, or saved while the field
 * took 40 characters (until 2026-12-25), may be.
 */
function nameFrom(saved: unknown): string {
	return typeof saved === 'string' ? saved.slice(0, LONGEST_NAME) : '';
}

/** The licence saved in a store; nothing when there is none, or when it can't be read. */
export function loadLicence(store: Store): Licence | undefined {
	const saved = store.read(NAME, VERSION);
	const earned = dayFrom(saved?.earned);
	const levels = saved?.levels;
	const chapters = saved?.chapters;
	if (!earned || !isCount(levels) || !isCount(chapters)) return undefined;
	return { earned, levels, chapters, name: nameFrom(saved?.name) };
}

/** Saves the licence. */
export function saveLicence(store: Store, { earned, levels, chapters, name }: Licence): void {
	const { year, month, day } = earned;
	store.write(NAME, VERSION, { earned: `${year}-${month}-${day}`, levels, chapters, name });
}

/** Clears the licence, with its name. */
export function forgetLicence(store: Store): void {
	store.remove(NAME);
}
