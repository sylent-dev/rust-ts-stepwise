import { describe, expect, it } from 'vitest';
import { journalFileName, journalFileText, readJournalFile } from './journal-file.ts';
import { type Journal, MOST_EVENTS } from './journal.ts';

/** A journal as the browser holds it, with these events. */
function journalWith(events: readonly unknown[]): Journal {
	return {
		session: 'a7f3c29e51b04d68',
		startedAt: new Date('2027-01-21T13:02:00.000Z'),
		events
	};
}

const OPENED = { id: '5e0c1b7a', at: '2027-01-21T13:04:10.120Z', type: 'level-opened' };

describe('the file of the journal', () => {
	it('is named after the start of the identifier of its session', () => {
		expect(journalFileName(journalWith([]))).toBe('stepwise-a7f3c2.json');
	});

	it('holds its format, its session, its start, its events as they are, and its fingerprint', async () => {
		// An event that waits in the memory of the page holds its time as a date.
		const later = { id: 'c92f04d3', at: new Date('2027-01-21T13:05:42.310Z'), type: 'later' };
		const file: unknown = JSON.parse(await journalFileText(journalWith([OPENED, later])));
		expect(file).toMatchObject({
			format: 2,
			session: 'a7f3c29e51b04d68',
			startedAt: '2027-01-21T13:02:00.000Z',
			full: false,
			events: [OPENED, { ...later, at: '2027-01-21T13:05:42.310Z' }]
		});
		expect(file).toHaveProperty('fingerprint', expect.stringMatching(/^[0-9a-f]{64}$/));
	});

	it('says whether the journal was full', async () => {
		const events = Array.from({ length: MOST_EVENTS }, () => ({}));
		expect(JSON.parse(await journalFileText(journalWith(events)))).toMatchObject({ full: true });
	});
});

describe('a file read', () => {
	it('gives back the journal exported, an event that this version doesn’t know included', async () => {
		const journal = journalWith([OPENED, { type: 'later', text: 'é « ” \u2028 \\' }, 7]);
		expect(await readJournalFile(await journalFileText(journal))).toEqual(journal);
	});

	it('is the same journal once indented another way', async () => {
		const file: unknown = JSON.parse(await journalFileText(journalWith([OPENED])));
		expect(await readJournalFile(JSON.stringify(file))).toEqual(journalWith([OPENED]));
	});

	it('is left out once changed, by one number, by a field or without its fingerprint', async () => {
		const text = await journalFileText(journalWith([{ ...OPENED, steps: 912 }]));
		const changes = [
			text.replace('912', '12'),
			text.replace('13:02:00', '13:12:00'),
			text.replace('"full": false', '"full": true'),
			text.replace(/"fingerprint": "[^"]+"/, '"fingerprint": ""'),
			text.replace(/,\s+"fingerprint": "[^"]+"/, '')
		];
		for (const changed of changes) {
			expect(changed).not.toBe(text);
			expect(await readJournalFile(changed)).toBe('changed');
		}
	});

	it('is left out from another format', async () => {
		const text = await journalFileText(journalWith([]));
		for (const format of ['1', '3']) {
			expect(await readJournalFile(text.replace('"format": 2', `"format": ${format}`))).toBe(
				'other-format'
			);
		}
	});

	it('is left out when it is no journal, or only the start of one', async () => {
		const text = await journalFileText(journalWith([OPENED]));
		for (const other of [
			'',
			'Hello',
			'null',
			'[]',
			'7',
			'{}',
			'{"format": 2}',
			text.slice(0, 120),
			text.replace('a7f3c29e51b04d68', 'my-session'),
			text.replace('"format": 2', '"format": "2"')
		]) {
			expect(await readJournalFile(other), other).toBe('no-journal');
		}
	});
});
