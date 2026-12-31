import { describe, expect, it } from 'vitest';
import { storeWith } from '#lib/storage/test-support.ts';
import { forgetJournal, JOURNAL_KEY, loadJournal, saveJournal } from './saved-journal.ts';
import { savedJournal } from './test-support.ts';

describe('the journal saved', () => {
	it('is nothing before it starts', () => {
		expect(loadJournal(storeWith(JOURNAL_KEY).store)).toBeUndefined();
	});

	it('comes back as it was saved, an event that this version doesn’t know included', () => {
		const events = [{ id: '5e0c1b7a', type: 'level-opened' }, { type: 'of a later version' }];
		const { store, held } = storeWith(JOURNAL_KEY, savedJournal({ events }));
		const journal = loadJournal(store);
		expect(journal).toEqual({
			session: 'a7f3c29e51b04d68',
			startedAt: new Date('2027-01-21T13:02:00.000Z'),
			events
		});
		if (journal) saveJournal(store, journal);
		expect(held[JOURNAL_KEY]).toBe(savedJournal({ events }));
	});

	it('leaves nothing in the browser once it is forgotten', () => {
		const { store, held } = storeWith(JOURNAL_KEY, savedJournal());
		forgetJournal(store);
		expect(held).toEqual({});
	});

	it.each([
		['damaged', '{"session":"a7f3'],
		['of another version', savedJournal().replace('"version":1', '"version":2')],
		['without its session', savedJournal({ session: undefined })],
		['with a session that is not one', savedJournal({ session: 'Camille' })],
		['without its start', savedJournal({ startedAt: undefined })],
		['with a start that is no time', savedJournal({ startedAt: 'this morning' })],
		['with events that are no list', savedJournal({ events: {} })]
	])('is nothing when it can’t be read: %s', (_, value) => {
		expect(loadJournal(storeWith(JOURNAL_KEY, value).store)).toBeUndefined();
	});
});
