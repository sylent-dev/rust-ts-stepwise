// The progress as a browser keeps it (see Local files in specs.md): under one name, each level by
// its stable name, whether it is done, the code that passed each of its maps, whether the bubble of
// its goal has opened by itself, its tries, whether its hint was offered and shown, whether its
// legend has been seen, and whether its code has opened it, beside the version of their shape:
// `{"levels":{"paint-a-square":{"done":true,"passed":{"1":"forward()\n"},"goalSeen":true,
// "tries":4,"hintOffered":true,"hintShown":false,"legendSeen":true,"openedByCode":false}},
// "version":1}`.
// A level whose progress can't be read is a level not started; a field that can't be read takes its
// default, and a map whose number or code can't be read is a map not passed.
//
// The shape is a contract between the versions of the website, as the one of the code is
// (lib/code/saved-code.ts): a field added to a level later (`goalSeen`, the tries and the hint, the
// legend seen, the levels opened by a code at step 21i) is read alone and takes its default when
// it is missing, without a new version. A save writes back the other levels as they were, and
// keeps beside the level saved the fields that this version doesn't know: a tab still open on the
// version before drops nothing that a newer one added. The store never writes over a newer
// version (lib/storage/store.ts).

import { CODE_KEY } from '#lib/code/saved-code.ts';
import { type Fields, hasFields, keyOf, type Store } from '#lib/storage/store.ts';
import { NOT_STARTED, type LevelProgress, type Progress } from './progress.ts';

/** The name the progress is saved under. */
const NAME = 'progress';

/** The version of the shape of what is saved. */
const VERSION = 1;

/**
 * The key of `localStorage` that holds the progress: another tab that saves it changes it, and
 * one that clears it removes it, which nothing else does (`clearedBy`).
 */
export const PROGRESS_KEY = keyOf(NAME);

/** What is saved for each level, by its stable name: nothing when it can't be read. */
function savedLevels(store: Store): Fields {
	const levels = store.read(NAME, VERSION)?.levels;
	return hasFields(levels) ? levels : {};
}

/** The number of a map as JSON writes it, a key: from 1, without a sign nor a zero before it. */
const MAP_NUMBER = /^[1-9][0-9]*$/;

/** The maps passed, each with its code: those whose number and code can be read. */
function passedFrom(saved: unknown): ReadonlyMap<number, string> {
	if (!hasFields(saved)) return new Map();
	return new Map(
		Object.entries(saved)
			.filter(
				(entry): entry is [string, string] =>
					MAP_NUMBER.test(entry[0]) && typeof entry[1] === 'string'
			)
			.map(([map, code]) => [Number(map), code])
	);
}

/** The tries as they were saved: a whole number from 0, or none. */
function triesFrom(saved: unknown): number {
	return typeof saved === 'number' && Number.isSafeInteger(saved) && saved > 0 ? saved : 0;
}

/** The progress of a level as it was saved; a level not started when it can't be read. */
function levelFrom(saved: unknown): LevelProgress {
	if (!hasFields(saved)) return NOT_STARTED;
	return {
		done: saved.done === true,
		passed: passedFrom(saved.passed),
		goalSeen: saved.goalSeen === true,
		tries: triesFrom(saved.tries),
		hintOffered: saved.hintOffered === true,
		hintShown: saved.hintShown === true,
		legendSeen: saved.legendSeen === true,
		openedByCode: saved.openedByCode === true
	};
}

/** The progress saved in a store, every level that can't be read left out. */
export function loadProgress(store: Store): Progress {
	return new Map(
		Object.entries(savedLevels(store))
			.filter(([, saved]) => hasFields(saved))
			.map(([level, saved]) => [level, levelFrom(saved)])
	);
}

/**
 * Saves the progress of a level, beside the progress of the others as it was saved, and beside the
 * fields of its own that this version doesn't know.
 */
export function saveLevelProgress(store: Store, level: string, progress: LevelProgress): void {
	const levels = savedLevels(store);
	const saved = levels[level];
	store.write(NAME, VERSION, {
		levels: {
			...levels,
			[level]: {
				...(hasFields(saved) ? saved : {}),
				done: progress.done,
				passed: Object.fromEntries(progress.passed),
				goalSeen: progress.goalSeen,
				tries: progress.tries,
				hintOffered: progress.hintOffered,
				hintShown: progress.hintShown,
				legendSeen: progress.legendSeen,
				openedByCode: progress.openedByCode
			}
		}
	});
}

/**
 * Clears the progress of every level, whatever the version of what is saved (**Clear all
 * progress**): the browser keeps nothing of it, as at a first visit.
 */
export function clearProgress(store: Store): void {
	store.remove(NAME);
}

/**
 * Whether a change of the storage that another tab has made, by its key and its new value, clears
 * the progress: **Clear all progress** alone removes the progress or the code, each removed when
 * there was some, so the change that removes one of them, or nothing more for a clearing that
 * found the progress missing, says it. Without a key, the browser has cleared everything that
 * Stepwise saved, which is a clearing too.
 */
export function clearedBy(key: string | null, newValue: string | null): boolean {
	return key === null || (newValue === null && (key === PROGRESS_KEY || key === CODE_KEY));
}
