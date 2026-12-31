// What writes the journal, over a storage in memory: every tab writes in the journal that the
// browser holds, and a browser that refuses loses nothing while the page is open.

import { describe, expect, it } from 'vitest';
import { hasFields, openStore } from '#lib/storage/store.ts';
import { memoryBackend } from '#lib/storage/test-support.ts';
import { type Happening, MOST_EVENTS } from './journal.ts';
import { Recorder } from './recorder.ts';
import { JOURNAL_KEY, loadJournal } from './saved-journal.ts';
import { savedJournal } from './test-support.ts';

/** A level opened, told apart by its name. */
function opened(level: string): Happening {
	return { type: 'level-opened', level };
}

/**
 * A browser that holds `journal`, or none, and refuses to save while `full` is true; and the
 * levels of the events that it holds, in their order.
 */
function browserWith(journal?: string) {
	const backend = memoryBackend(journal === undefined ? {} : { [JOURNAL_KEY]: journal });
	const browser = {
		full: false,
		held: backend.held,
		open: () => ({
			...backend,
			setItem: (key: string, value: string) => {
				if (browser.full) throw new Error('the storage is full');
				backend.setItem(key, value);
			}
		}),
		levels: (): unknown[] => {
			const saved = loadJournal(
				openStore(
					() => backend,
					() => {}
				)
			);
			return saved?.events.map((event) => (hasFields(event) ? event.level : event)) ?? [];
		}
	};
	return browser;
}

/** The levels of the events of the journal that runs, as its page counts and exports them. */
function levelsOf(recorder: Recorder): unknown[] | undefined {
	return recorder.running()?.events.map((event) => (hasFields(event) ? event.level : event));
}

/** Another tab clears the journal: its key goes. */
function clearInAnotherTab({ held }: { held: Record<string, string> }): void {
	// eslint-disable-next-line @typescript-eslint/no-dynamic-delete -- what another tab removes is a key of what is held
	delete held[JOURNAL_KEY];
}

describe('the recorder of the journal', () => {
	it('writes nothing while no journal runs', () => {
		const browser = browserWith();
		new Recorder(browser.open).note(opened('first-steps'));
		expect(browser.held).toEqual({});
	});

	it('writes each event after those before it, in the journal that every tab shares', () => {
		const browser = browserWith(savedJournal());
		const [one, other] = [new Recorder(browser.open), new Recorder(browser.open)];
		one.note(opened('a'));
		other.note(opened('b'));
		one.note(opened('c'));
		expect(browser.levels()).toEqual(['a', 'b', 'c']);
	});

	it('follows a journal that another tab starts, then clears', () => {
		const browser = browserWith();
		const recorder = new Recorder(browser.open);
		recorder.note(opened('before'));
		browser.held[JOURNAL_KEY] = savedJournal();
		recorder.note(opened('during'));
		expect(browser.levels()).toEqual(['during']);
		clearInAnotherTab(browser);
		recorder.note(opened('after'));
		expect(browser.held).toEqual({});
	});

	it('writes once a program told again, and each of two programs that look alike', () => {
		const browser = browserWith(savedJournal());
		const recorder = new Recorder(browser.open);
		/** A program stopped, started at this second. */
		const stopped = (second: number): Happening => ({
			type: 'program',
			level: 'sandbox',
			by: 'run',
			startedAt: new Date(Date.UTC(2027, 0, 21, 13, 5, second)),
			end: 'stopped',
			errors: [],
			steps: 3,
			cells: 0
		});
		recorder.note(stopped(1));
		recorder.note(stopped(1));
		expect(browser.levels()).toHaveLength(1);
		recorder.note(stopped(2));
		expect(browser.levels()).toHaveLength(2);
	});

	it('writes no more once the journal is full, and keeps what it has', () => {
		const events = Array.from({ length: MOST_EVENTS - 1 }, () => ({ level: 'old' }));
		const browser = browserWith(savedJournal({ events }));
		const recorder = new Recorder(browser.open);
		recorder.note(opened('last'));
		const full = browser.held[JOURNAL_KEY];
		recorder.note(opened('too late'));
		expect(browser.levels()).toHaveLength(MOST_EVENTS);
		expect(browser.levels().at(-1)).toBe('last');
		expect(browser.held[JOURNAL_KEY]).toBe(full);
	});

	it('keeps the events that the browser refuses until it takes them, each once', () => {
		const browser = browserWith(savedJournal());
		const recorder = new Recorder(browser.open);
		recorder.note(opened('a'));
		browser.full = true;
		recorder.note(opened('b'));
		recorder.note(opened('c'));
		expect(browser.levels()).toEqual(['a']);
		browser.full = false;
		recorder.note(opened('d'));
		recorder.note(opened('e'));
		expect(browser.levels()).toEqual(['a', 'b', 'c', 'd', 'e']);
	});

	it('forgets the events refused once the journal is cleared', () => {
		const browser = browserWith(savedJournal());
		const recorder = new Recorder(browser.open);
		browser.full = true;
		recorder.note(opened('refused'));
		browser.full = false;
		clearInAnotherTab(browser);
		recorder.note(opened('off'));
		browser.held[JOURNAL_KEY] = savedJournal();
		recorder.note(opened('another session'));
		expect(browser.levels()).toEqual(['another session']);
	});

	it('never writes the events refused in the journal of another session', () => {
		const browser = browserWith(savedJournal());
		const recorder = new Recorder(browser.open);
		browser.full = true;
		recorder.note(opened('refused'));
		browser.full = false;
		// Another tab clears the journal and starts another one, before this tab writes again.
		browser.held[JOURNAL_KEY] = savedJournal({ session: '0123456789abcdef' });
		recorder.note(opened('another session'));
		expect(browser.levels()).toEqual(['another session']);
	});

	it('starts a journal that every tab sees, and that a second start leaves alone', () => {
		const browser = browserWith();
		const [one, other] = [new Recorder(browser.open), new Recorder(browser.open)];
		expect(one.running()).toBeUndefined();
		one.start();
		one.note(opened('a'));
		other.start();
		expect(levelsOf(other)).toEqual(['a']);
		expect(other.running()).toMatchObject({ session: one.running()?.session, refused: false });
	});

	it('leaves nothing once it clears the journal, and starts another session', () => {
		const browser = browserWith();
		const recorder = new Recorder(browser.open);
		recorder.start();
		const before = recorder.running()?.session;
		recorder.note(opened('a'));
		recorder.clear();
		expect(recorder.running()).toBeUndefined();
		expect(browser.held).toEqual({});
		recorder.start();
		expect(recorder.running()?.session).not.toBe(before);
		expect(levelsOf(recorder)).toEqual([]);
	});

	it('gives the events refused with the journal, and says so until the browser takes them', () => {
		const browser = browserWith(savedJournal());
		const recorder = new Recorder(browser.open);
		recorder.note(opened('a'));
		browser.full = true;
		recorder.note(opened('b'));
		expect(levelsOf(recorder)).toEqual(['a', 'b']);
		expect(recorder.running()?.refused).toBe(true);
		browser.full = false;
		recorder.note(opened('c'));
		expect(levelsOf(recorder)).toEqual(['a', 'b', 'c']);
		expect(recorder.running()?.refused).toBe(false);
	});

	it('tries again to save the events refused of a journal full since', () => {
		const events = Array.from({ length: MOST_EVENTS - 1 }, () => ({ level: 'old' }));
		const browser = browserWith(savedJournal({ events }));
		const recorder = new Recorder(browser.open);
		browser.full = true;
		recorder.note(opened('last'));
		browser.full = false;
		recorder.note(opened('too late'));
		expect(browser.levels()).toHaveLength(MOST_EVENTS);
		expect(browser.levels().at(-1)).toBe('last');
		expect(recorder.running()?.refused).toBe(false);
	});
});

describe('a journal that the browser refuses as it starts', () => {
	it('goes on in the memory of the page when the storage is blocked, until it is cleared', () => {
		const recorder = new Recorder(() => {
			throw new Error('blocked');
		});
		recorder.note(opened('before'));
		expect(recorder.running()).toBeUndefined();
		recorder.start();
		recorder.note(opened('a'));
		recorder.note(opened('b'));
		expect(levelsOf(recorder)).toEqual(['a', 'b']);
		expect(recorder.running()?.refused).toBe(true);
		recorder.clear();
		expect(recorder.running()).toBeUndefined();
	});

	it('is full at the same number of events in the memory of the page', () => {
		const recorder = new Recorder(() => {
			throw new Error('blocked');
		});
		recorder.start();
		for (let count = 0; count <= MOST_EVENTS; count += 1) recorder.note(opened('a'));
		expect(levelsOf(recorder)).toHaveLength(MOST_EVENTS);
	});

	it('is saved whole as soon as the storage has room, under the same session', () => {
		const browser = browserWith();
		browser.full = true;
		const recorder = new Recorder(browser.open);
		recorder.start();
		recorder.note(opened('a'));
		const { session, startedAt } = recorder.running() ?? {};
		expect(browser.held).toEqual({});
		browser.full = false;
		recorder.note(opened('b'));
		expect(browser.levels()).toEqual(['a', 'b']);
		expect(recorder.running()).toMatchObject({ session, startedAt, refused: false });
		// Saved now, it is cleared by another tab as any other.
		clearInAnotherTab(browser);
		expect(recorder.running()).toBeUndefined();
	});
});
