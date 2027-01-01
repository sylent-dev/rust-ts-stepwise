import { describe, expect, it } from 'vitest';
import { type Happening, eventOf } from './journal.ts';
import { readEvent } from './read-event.ts';

const PROGRAM = {
	type: 'program',
	level: 'first-steps',
	map: 1,
	by: 'run',
	startedAt: new Date('2027-01-21T13:04:10.120Z'),
	end: 'error',
	errors: ['bump'],
	steps: 4,
	cells: 2
} satisfies Happening;

/** What a file holds of an event, with some fields replaced. */
function written(happening: Happening, field: object = {}): unknown {
	return JSON.parse(JSON.stringify({ ...eventOf(happening), ...field }));
}

describe('an event read from a file', () => {
	it('is the event written, whatever happened', () => {
		const happenings: Happening[] = [
			{ type: 'level-opened', level: 'first-steps' },
			{ type: 'level-done', level: 'first-steps' },
			{ type: 'hint-shown', level: 'first-steps' },
			PROGRAM,
			{ type: 'manual-opened', level: 'first-steps', in: 'drawer', place: 'loops#while' },
			{ type: 'manual-opened', in: 'tab' }
		];
		for (const happening of happenings) {
			const event = eventOf(happening);
			expect(readEvent(JSON.parse(JSON.stringify(event)))).toEqual(event);
		}
	});

	it('is the program of the sandbox, whose map has no number', () => {
		const read = readEvent(written({ ...PROGRAM, level: 'sandbox', map: undefined, by: 'step' }));
		expect(read).toMatchObject({ level: 'sandbox', by: 'step' });
		expect(read).toHaveProperty('map', undefined);
	});

	it('leaves out an error that this version does not know, and keeps the program', () => {
		const errors = ['bump', 'of-a-later-version', 7, 'toString'];
		expect(readEvent(written(PROGRAM, { errors }))).toMatchObject({ errors: ['bump'] });
	});

	it('is nothing when a field is missing or is of another kind', () => {
		for (const field of [
			{ id: undefined },
			{ at: 'yesterday' },
			{ at: 7 },
			{ type: 'of-a-later-version' },
			{ type: undefined },
			{ level: undefined },
			{ by: 'hand' },
			{ startedAt: undefined },
			{ end: 'toString' },
			{ errors: 'bump' },
			{ steps: -1 },
			{ steps: 1.5 },
			{ cells: '2' }
		]) {
			expect(readEvent(written(PROGRAM, field)), JSON.stringify(field)).toBeUndefined();
		}
		for (const value of [null, undefined, 7, 'level-opened', [], {}]) {
			expect(readEvent(value)).toBeUndefined();
		}
		expect(readEvent(written({ type: 'manual-opened', in: 'tab' }, { in: 'window' }))).toBe(
			undefined
		);
	});
});
