// What the tests of the session journal share: a journal as a browser holds it. Used by the tests
// alone.

import { keyOf } from '#lib/storage/store.ts';

/** The key of `localStorage` that holds the journal. */
export const JOURNAL_KEY = keyOf('journal');

/** What a browser holds for a journal that runs, one field replaced or added by `field`. */
export function savedJournal(field: object = {}): string {
	const fields = {
		session: 'a7f3c29e51b04d68',
		startedAt: '2027-01-21T13:02:00.000Z',
		events: []
	};
	return JSON.stringify({ ...fields, ...field, version: 1 });
}
