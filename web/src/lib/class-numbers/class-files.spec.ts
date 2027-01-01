import { describe, expect, it } from 'vitest';
import type { Journal } from '#lib/journal/journal.ts';
import { journalFileText } from '#lib/journal/journal-file.ts';
import { type GivenFile, NO_FILES, readFiles, withFiles } from './class-files.ts';
import { finishes, journalOf, opens, runs } from './test-support.ts';

/** A file of the browser that holds this text. */
function fileOf(text: string, size = text.length): GivenFile {
	return { size, text: () => Promise.resolve(text) };
}

/** The files of these journals. */
function exported(...journals: Journal[]): Promise<GivenFile[]> {
	return Promise.all(journals.map(async (journal) => fileOf(await journalFileText(journal))));
}

describe('the files of a class', () => {
	it('are one journal for each session, whatever else is given with them', async () => {
		const [one, other] = [journalOf(1, [[0, opens('first-steps')]]), journalOf(2, [])];
		const files = await exported(one, other);
		const changed = fileOf((await journalFileText(one)).replace('first-steps', 'sunny-square'));
		const read = await readFiles([...files, fileOf('Hello'), changed]);
		expect(withFiles(NO_FILES, read)).toEqual({
			journals: [one, other],
			leftOut: ['no-journal', 'changed']
		});
	});

	it('leave out a file too large, without reading it, and one that cannot be read', async () => {
		const unread: GivenFile = {
			size: 20_000_000,
			text: () => {
				throw new Error('This file must not be read.');
			}
		};
		const folder: GivenFile = { size: 0, text: () => Promise.reject(new Error('A folder')) };
		expect(await readFiles([unread, folder])).toEqual(['no-journal', 'no-journal']);
	});

	it('are read whatever one of them holds, a journal made to fail included', async () => {
		const journal = journalOf(1, []);
		const [good] = await exported(journal);
		const deep = JSON.stringify({ ...journal, format: 2, events: 'DEEP' }).replace(
			'"DEEP"',
			'['.repeat(20_000) + ']'.repeat(20_000)
		);
		expect(good && (await readFiles([fileOf(deep), good]))).toEqual(['no-journal', journal]);
	});

	it('add those given later, and say why the last ones alone are left out', () => {
		const [one, other] = [journalOf(1, []), journalOf(2, [])];
		const first = withFiles(NO_FILES, [one, 'changed']);
		expect(withFiles(first, [other])).toEqual({ journals: [one, other], leftOut: [] });
	});

	it('count once a journal given twice, and every event of one exported twice', () => {
		const start = [
			[0, opens('first-steps')],
			[1, runs('first-steps')]
		] as const;
		const sooner = journalOf(1, start);
		const later = journalOf(1, [...start, [2, finishes('first-steps')]]);
		for (const given of [
			[sooner, later],
			[later, sooner],
			[later, later]
		]) {
			const { journals } = withFiles(NO_FILES, given);
			expect(journals).toEqual([later]);
		}
	});

	it('keep apart two events without an identifier', () => {
		const strange = { ...journalOf(1, []), events: [7, { type: 'of-a-later-version' }] };
		expect(withFiles(NO_FILES, [strange, strange]).journals[0]?.events).toHaveLength(2);
	});
});
