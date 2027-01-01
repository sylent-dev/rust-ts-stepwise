// The journal as a browser keeps it (see Session journal and Local files in specs.md): under one
// name, the identifier of its session, when it started and its events, beside the version of their
// shape: `{"session":"a7f3c29e51b04d68","startedAt":"2027-01-21T13:02:00.000Z","events":[…],
// "version":1}`. A journal whose identifier, start or events can't be read is none: it is off.
//
// Its events are read and written back as they are, whatever they hold: their shape is the one of
// the file that the journal gives (`format`), which is checked where a file is read.

import { keyOf, type Store } from '#lib/storage/store.ts';
import type { Journal } from './journal.ts';
import { readJournal } from './read-journal.ts';

/** The name the journal is saved under. */
const NAME = 'journal';

/** The version of the shape of what is saved. */
const VERSION = 1;

/**
 * The key of `localStorage` that holds the journal: another tab that starts it, writes in it or
 * clears it changes it.
 */
export const JOURNAL_KEY = keyOf(NAME);

/** The journal saved in a store; nothing when none runs, or when it can't be read. */
export function loadJournal(store: Store): Journal | undefined {
	return readJournal(store.read(NAME, VERSION));
}

/** Saves the journal. */
export function saveJournal(store: Store, { session, startedAt, events }: Journal): void {
	store.write(NAME, VERSION, { session, startedAt, events });
}

/** Removes the journal, with every event. */
export function forgetJournal(store: Store): void {
	store.remove(NAME);
}
