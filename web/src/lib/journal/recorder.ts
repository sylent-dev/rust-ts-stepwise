// What writes the session journal in a browser (see Session journal in specs.md), while it runs.
// It holds no journal of its own: each event is added to the journal as the browser holds it at
// that moment, so that every tab where Stepwise is open writes in the same one, from the moment
// that a tab starts it until a tab clears it. Two tabs that write within the same tenth of a second
// may lose the event of the first, which Chromium and WebKit haven't shown to the second yet: no
// learner plays in two tabs at once, and the tab of the manual writes nothing. The journal is
// written whole at each event, which takes 4 milliseconds for one nearly full (measured on
// 2026-12-31 in Chromium and Firefox), at most once per program.

import { type Backend, openStore, type Store } from '#lib/storage/store.ts';
import { eventOf, type Happening, isFull, type Journal, withEvents } from './journal.ts';
import { loadJournal, saveJournal } from './saved-journal.ts';

export class Recorder {
	/**
	 * A store of its own, over the same storage as the progress: a browser that refuses to keep the
	 * journal says nothing to the learner, whose progress may still be saved.
	 */
	readonly #store: Store;
	/** How many times the browser has refused to save. */
	#refusals = 0;
	/**
	 * The events that the browser has refused to keep, its storage full, and their session: they
	 * wait here, while the page is open, for a save that it takes. Nothing while none waits.
	 */
	#unsaved: Pick<Journal, 'session' | 'events'> | undefined;

	/** `open` gives the storage of the browser, and may throw (see `openStore`). */
	constructor(open: () => Backend) {
		this.#store = openStore(open, () => {
			this.#refusals += 1;
		});
	}

	/** Writes down what happens now; nothing while no journal runs, nor once it is full. */
	note(happening: Happening): void {
		const journal = loadJournal(this.#store);
		if (!journal) {
			// Cleared since, maybe by another tab: what waited goes with it.
			this.#unsaved = undefined;
			return;
		}
		if (isFull(journal)) return;
		const { session } = journal;
		// Cleared, then started again by another tab: what waited was of the session before.
		const waiting = this.#unsaved?.session === session ? this.#unsaved.events : [];
		const next = withEvents(journal, [...waiting, eventOf(happening)]);
		const refusals = this.#refusals;
		saveJournal(this.#store, next);
		const saved = this.#refusals === refusals;
		this.#unsaved = saved
			? undefined
			: { session, events: next.events.slice(journal.events.length) };
	}
}
