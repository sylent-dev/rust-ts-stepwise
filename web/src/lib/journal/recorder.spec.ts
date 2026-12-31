// What writes the journal, over a storage in memory: every tab writes in the journal that the
// browser holds, and a browser that refuses loses nothing while the page is open.

import { describe, expect, it } from 'vitest';
import { hasFields, openStore } from '#lib/storage/store.ts';
import { memoryBackend } from '#lib/storage/test-support.ts';
import { type Happening, MOST_EVENTS } from './journal.ts';
import { Recorder } from './recorder.ts';
import { loadJournal } from './saved-journal.ts';
import { JOURNAL_KEY, savedJournal } from './test-support.ts';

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
		// eslint-disable-next-line @typescript-eslint/no-dynamic-delete -- another tab that clears the journal removes its key
		delete browser.held[JOURNAL_KEY];
		recorder.note(opened('after'));
		expect(browser.held).toEqual({});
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
		// eslint-disable-next-line @typescript-eslint/no-dynamic-delete -- another tab that clears the journal removes its key
		delete browser.held[JOURNAL_KEY];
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

	it('does nothing, without a word, in a browser that blocks its storage', () => {
		const recorder = new Recorder(() => {
			throw new Error('blocked');
		});
		expect(() => {
			recorder.note(opened('first-steps'));
		}).not.toThrow();
	});
});
