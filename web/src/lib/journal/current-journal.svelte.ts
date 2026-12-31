// The session journal of this browser (see recorder.ts): the screens tell it what happens, and it
// writes it down while the journal runs; its page starts it, exports it and clears it. The screens
// follow it as it changes, in this tab or in another one.

import type { Happening } from './journal.ts';
import { Recorder, type RunningJournal } from './recorder.ts';

const recorder = new Recorder(() => window.localStorage);

let current = $state.raw(recorder.running());

/** The journal that runs; nothing while none does. It follows the journal as it changes. */
export function currentJournal(): RunningJournal | undefined {
	return current;
}

/** Starts the journal, unless one runs already. */
export function startJournal(): void {
	recorder.start();
	followSavedJournal();
}

/** Erases every event of the journal, and turns it off. */
export function clearJournal(): void {
	recorder.clear();
	followSavedJournal();
}

/**
 * Writes down what happens now in the session journal, while it runs; nothing otherwise. It reads
 * no signal: an effect may call it without following the journal, and so may its cleanup.
 */
export function noteInJournal(happening: Happening): void {
	recorder.note(happening);
	followSavedJournal();
}

/** Takes the journal as the browser holds it now: another tab has just written in it. */
export function followSavedJournal(): void {
	current = recorder.running();
}
