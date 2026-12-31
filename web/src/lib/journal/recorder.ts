// What starts, writes and clears the session journal in a browser (see Session journal in
// specs.md). It holds no journal of its own: each event is added to the journal as the browser
// holds it at that moment, so that every tab where Stepwise is open writes in the same one, from
// the moment that a tab starts it until a tab clears it. Two tabs that write within the same tenth
// of a second may lose the event of the first, which Chromium and WebKit haven't shown to the
// second yet: no learner plays in two tabs at once, and the tab of the manual writes nothing. The
// journal is written whole at each event, then read back, which takes 8 milliseconds at most for one
// nearly full (measured on 2026-12-31 in the three browsers), at most once per program.
//
// What the browser refuses to keep, blocked or full, waits here while the page is open: the events
// that it refused of a journal that it holds, or the whole journal when it refused its start.

import { type Backend, hasFields, openStore, type Store } from '#lib/storage/store.ts';
import {
	eventOf,
	type Happening,
	isFull,
	type Journal,
	newJournal,
	withEvents
} from './journal.ts';
import { forgetJournal, loadJournal, saveJournal } from './saved-journal.ts';

/** The journal that runs, as this page knows it. */
export interface RunningJournal extends Journal {
	/** Whether the page holds events that the browser refuses to keep: they go with the page. */
	readonly refused: boolean;
}

/** What the browser has refused to keep of a journal. */
interface Waiting {
	/** The journal, with the events refused alone. */
	readonly journal: Journal;
	/** Whether they are all its events: the browser holds nothing of it, refused as it started. */
	readonly whole: boolean;
}

/**
 * Whether the last event that the browser holds is this program already, known by when it started:
 * Firefox may cut the code of a closing tab short once the program is written, and its end is then
 * told again (see `#end` in level-screen/program.ts).
 */
function isToldAgain(happening: Happening, held: Journal | undefined): boolean {
	const last = held?.events.at(-1);
	return (
		happening.type === 'program' &&
		hasFields(last) &&
		last.type === 'program' &&
		last.startedAt === happening.startedAt.toISOString()
	);
}

export class Recorder {
	/**
	 * A store of its own, over the same storage as the progress: a browser that refuses to keep the
	 * journal says nothing to the learner, whose progress may still be saved.
	 */
	readonly #store: Store;
	/** What waits for a save that the browser takes; nothing while it keeps everything. */
	#waiting: Waiting | undefined;

	/** `open` gives the storage of the browser, and may throw (see `openStore`). */
	constructor(open: () => Backend) {
		this.#store = openStore(open, () => {
			// What the browser refuses is read back at each save (`#save`).
		});
	}

	/** The journal that runs, what the browser refuses of it included; nothing while none does. */
	running(): RunningJournal | undefined {
		return this.#runningOver(loadJournal(this.#store));
	}

	/** Starts a journal; nothing when one runs already, which another tab may have started. */
	start(): void {
		if (!this.running()) this.#save(newJournal(), undefined);
	}

	/** Erases the journal, which no longer runs. */
	clear(): void {
		this.#waiting = undefined;
		forgetJournal(this.#store);
	}

	/**
	 * Writes down what happens now; nothing while no journal runs, nor once it is full. A program
	 * told again is written once.
	 */
	note(happening: Happening): void {
		const held = loadJournal(this.#store);
		const journal = this.#runningOver(held);
		if (!journal) {
			// Cleared since, maybe by another tab: what waited goes with it.
			this.#waiting = undefined;
			return;
		}
		// Once it is full, it still tries again to save what waits.
		if (isFull(journal) && !journal.refused) return;
		if (isToldAgain(happening, held)) return;
		this.#save(withEvents(journal, [eventOf(happening)]), held);
	}

	/** The journal that runs over the one that the browser holds, `held`: with what waits of it. */
	#runningOver(held: Journal | undefined): RunningJournal | undefined {
		const waiting = this.#waiting;
		if (!held) return waiting?.whole ? { ...waiting.journal, refused: true } : undefined;
		// Another session: cleared, then started again by another tab, what waited is of the one before.
		if (waiting?.journal.session !== held.session) return { ...held, refused: false };
		return { ...withEvents(held, waiting.journal.events), refused: true };
	}

	/** Saves a journal in place of the one that the browser holds, `held`; what it refuses waits. */
	#save(journal: Journal, held: Journal | undefined): void {
		saveJournal(this.#store, journal);
		const kept = loadJournal(this.#store);
		const taken = kept?.session === journal.session && kept.events.length === journal.events.length;
		const { session, startedAt, events } = journal;
		const refused = events.slice(held?.events.length ?? 0);
		this.#waiting = taken
			? undefined
			: { journal: { session, startedAt, events: refused }, whole: held === undefined };
	}
}
