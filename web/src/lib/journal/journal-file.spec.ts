import { describe, expect, it } from 'vitest';
import { journalFileName, journalFileText } from './journal-file.ts';
import { type Journal, MOST_EVENTS } from './journal.ts';

/** A journal as the browser holds it, with these events. */
function journalWith(events: readonly unknown[]): Journal {
	return {
		session: 'a7f3c29e51b04d68',
		startedAt: new Date('2027-01-21T13:02:00.000Z'),
		events
	};
}

describe('the file of the journal', () => {
	it('is named after the start of the identifier of its session', () => {
		expect(journalFileName(journalWith([]))).toBe('stepwise-a7f3c2.json');
	});

	it('holds its format, its session, its start and its events, as they are', () => {
		const events = [
			{ id: '5e0c1b7a', at: '2027-01-21T13:04:10.120Z', type: 'level-opened' },
			// An event that waits in the memory of the page holds its time as a date.
			{ id: 'c92f04d3', at: new Date('2027-01-21T13:05:42.310Z'), type: 'of a later version' }
		];
		expect(JSON.parse(journalFileText(journalWith(events)))).toEqual({
			format: 1,
			session: 'a7f3c29e51b04d68',
			startedAt: '2027-01-21T13:02:00.000Z',
			full: false,
			events: [events[0], { ...events[1], at: '2027-01-21T13:05:42.310Z' }]
		});
	});

	it('says whether the journal was full', () => {
		const events = Array.from({ length: MOST_EVENTS }, () => ({}));
		expect(JSON.parse(journalFileText(journalWith(events)))).toMatchObject({ full: true });
	});
});
