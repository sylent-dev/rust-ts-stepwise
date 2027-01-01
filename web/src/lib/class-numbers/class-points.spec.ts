import { describe, expect, it } from 'vitest';
import type { Journal, ProgramHappening } from '#lib/journal/journal.ts';
import { type ClassPoint, classPoints, type PointName, POINTS } from './class-points.ts';
import { classLevels } from './level-numbers.ts';
import { journalOf, opens, runs, type Told } from './test-support.ts';

const PATH = ['first-steps', 'sunny-square', 'the-stairs'];

/** The points of a class, a journal for each list of what happens. */
function pointsOf(...journals: readonly (readonly Told[])[]): readonly ClassPoint[] {
	return pointsOfJournals(journals.map((told, session) => journalOf(session, told)));
}

function pointsOfJournals(journals: readonly Journal[]): readonly ClassPoint[] {
	return classPoints(journals, classLevels(journals, PATH).levels);
}

/** The point of this name. */
function pointOf(points: readonly ClassPoint[], name: PointName): ClassPoint | undefined {
	return points.find((point) => point.name === name);
}

/** A program of the first level, `fields` in place of its own. */
function program(fields: Partial<ProgramHappening>): Told {
	return [1, { ...runs('first-steps'), ...fields }];
}

describe('the points of a class', () => {
	it('add up what every journal counts, the sandbox included', () => {
		const points = pointsOf(
			[
				program({ steps: 10, cells: 3 }),
				program({ steps: 5, cells: 1, end: 'stopped' }),
				program({ steps: 0, cells: 0, end: 'refused', errors: ['expected-colon'] }),
				[2, { type: 'hint-shown', level: 'first-steps' }]
			],
			[
				program({ level: 'sandbox', map: undefined, steps: 100, cells: 50, end: 'ended' }),
				[2, { type: 'manual-opened', in: 'tab' }],
				[3, { type: 'manual-opened', level: 'sandbox', in: 'drawer', place: 'loops#while' }]
			],
			[
				program({ steps: 2, cells: 1, end: 'error', errors: ['bump'] }),
				program({ steps: 2, cells: 1, end: 'error', errors: ['bump'] })
			]
		);
		expect(points.slice(0, 7)).toEqual([
			{ name: 'programs', value: 6 },
			{ name: 'steps', value: 119 },
			{ name: 'cells', value: 56 },
			{ name: 'hints', value: 1 },
			{ name: 'manual', value: 2 },
			{ name: 'stops', value: 1 },
			{ name: 'walls', value: 2 }
		]);
	});

	it('come in the order of the cards', () => {
		const told: Told[] = [[1, runs('first-steps', 'unknown-name')]];
		expect(pointsOf(told, told, told).map(({ name }) => name)).toEqual(POINTS);
	});

	it('name the level that took the most programs of all, not for each journal', () => {
		const everyone: Told[] = [
			[1, runs('first-steps')],
			[2, runs('first-steps')]
		];
		// Three of the five, three programs each: more for each, fewer in all.
		const further: Told[] = [
			...everyone,
			[3, runs('sunny-square')],
			[4, runs('sunny-square')],
			[5, runs('sunny-square')]
		];
		const points = pointsOf(everyone, everyone, further, further, further);
		expect(pointOf(points, 'level')).toEqual({ name: 'level', value: 10, level: 'first-steps' });
	});

	it('name the first level of the path between two that took as many programs', () => {
		const told: Told[] = [
			[1, runs('sunny-square')],
			[2, runs('first-steps')]
		];
		const points = pointsOf(told, told, told);
		expect(pointOf(points, 'level')).toEqual({ name: 'level', value: 3, level: 'first-steps' });
	});

	it('never name a level that fewer than three opened, nor the sandbox', () => {
		const alone: Told[] = Array.from({ length: 9 }, (_, minute) => [minute, runs('the-stairs')]);
		const sandbox: Told[] = Array.from({ length: 9 }, (_, minute) => [minute, runs('sandbox')]);
		const one: Told = [1, runs('first-steps')];
		const points = pointsOf([one, ...alone], [one, ...sandbox], [one]);
		expect(pointOf(points, 'level')).toEqual({ name: 'level', value: 3, level: 'first-steps' });
	});

	it('name the family of errors that the most programs met, each once in a program', () => {
		const points = pointsOf(
			[[1, runs('first-steps', 'unknown-name')]],
			[[1, runs('first-steps', 'unknown-function')]],
			[[1, runs('first-steps', 'expected-colon', 'unclosed-text', 'single-quote')]]
		);
		expect(pointOf(points, 'error')).toEqual({ name: 'error', value: 2, family: 'NameError' });
	});

	it('leave the wall out of the errors, which has its own point, never the rest of its family', () => {
		const wall: Told[] = [1, 2, 3].map((minute) => [minute, runs('first-steps', 'bump')]);
		const colon: Told[] = [[4, runs('first-steps', 'expected-colon')]];
		const empty: Told[] = [
			[4, runs('first-steps', 'no-item-here')],
			[5, runs('first-steps', 'already-carrying')]
		];
		expect(pointOf(pointsOf(wall, colon, wall), 'error')).toMatchObject({ family: 'SyntaxError' });
		expect(pointOf(pointsOf(wall, colon, empty), 'error')).toMatchObject({ family: 'RobotError' });
	});

	it('leave out a point without a name to give, and keep a number of zero', () => {
		const opened: Told[] = [[0, opens('first-steps')]];
		const points = pointsOf(opened, opened, opened);
		expect(points.map(({ name }) => name)).toEqual(POINTS.slice(0, 7));
		expect(points.every(({ value }) => value === 0)).toBe(true);
	});

	it('leave out a mistake of the application and an event that cannot be read', () => {
		const told: Told[] = [[1, runs('first-steps', 'internal')]];
		const journals = [1, 2, 3].map((session) => {
			const journal = journalOf(session, told);
			return { ...journal, events: [null, { type: 'program' }, ...journal.events] };
		});
		const points = pointsOfJournals(journals);
		expect(pointOf(points, 'programs')?.value).toBe(3);
		expect(pointOf(points, 'error')).toBeUndefined();
	});
});
