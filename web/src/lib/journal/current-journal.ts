// The session journal of this browser (see recorder.ts): the screens tell it what happens, and it
// writes it down while the journal runs. It is off until its page starts it.

import type { Happening } from './journal.ts';
import { Recorder } from './recorder.ts';

const recorder = new Recorder(() => window.localStorage);

/**
 * Writes down what happens now in the session journal, while it runs; nothing otherwise. It reads
 * and writes no signal: the cleanup of an effect may call it.
 */
export function noteInJournal(happening: Happening): void {
	recorder.note(happening);
}
