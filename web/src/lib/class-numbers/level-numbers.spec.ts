import { describe, expect, it } from 'vitest';
import { classLevels, hardestLevels, type LevelNumbers, programsEach } from './level-numbers.ts';
import { finishes, journalOf, opens, runs, type Told } from './test-support.ts';

const LEVEL = 'first-steps';

/** The numbers of the one level that these journals opened. */
function numbersOf(...journals: readonly (readonly Told[])[]): LevelNumbers | undefined {
	return classLevels(
		journals.map((told, session) => journalOf(session, told)),
		[LEVEL]
	).levels[0];
}

/** A level opened, then finished some minutes later. */
function doneIn(minutes: number): Told[] {
	return [
		[1, opens(LEVEL)],
		[1 + minutes, finishes(LEVEL)]
	];
}

describe('the numbers of a level', () => {
	it('count those who opened it, who finished it and who asked for its hint, each once', () => {
		const numbers = numbersOf(
			[
				[0, opens(LEVEL)],
				[1, { type: 'hint-shown', level: LEVEL }],
				[2, opens(LEVEL)],
				[3, { type: 'hint-shown', level: LEVEL }],
				[4, finishes(LEVEL)]
			],
			[[0, opens(LEVEL)]],
			// On the screen before the journal started: no event says that it opens.
			[[2, runs(LEVEL)]]
		);
		expect(numbers).toMatchObject({ opened: 3, done: 1, hints: 1 });
	});

	it('give the programs, and their average for everyone who opened it', () => {
		const numbers = numbersOf(
			[
				[1, runs(LEVEL)],
				[2, runs(LEVEL)],
				[3, runs(LEVEL)]
			],
			[[1, runs(LEVEL)]],
			[[0, opens(LEVEL)]]
		);
		expect(numbers?.programs).toBe(4);
		expect(numbers && programsEach(numbers)).toBeCloseTo(4 / 3);
	});

	it('give the time in the middle of those who finished it, between two the mean of both', () => {
		const minutes = (numbers: LevelNumbers | undefined) => (numbers?.time ?? NaN) / 60_000;
		expect(minutes(numbersOf(doneIn(2), doneIn(40), doneIn(3)))).toBe(3);
		expect(minutes(numbersOf(doneIn(2), doneIn(40), doneIn(3), doneIn(5)))).toBe(4);
	});

	it('give no time when fewer than three finished it', () => {
		expect(numbersOf(doneIn(2), doneIn(3), [[0, opens(LEVEL)]])).toMatchObject({
			done: 2,
			time: undefined
		});
	});

	it('count the time from the first opening, or from the start of the journal', () => {
		const back: Told[] = [
			[1, opens(LEVEL)],
			[6, opens(LEVEL)],
			[7, finishes(LEVEL)]
		];
		const already: Told[] = [
			[6, finishes(LEVEL)],
			[8, opens(LEVEL)]
		];
		const reloaded: Told[] = [
			[2, runs(LEVEL)],
			[5, opens(LEVEL)],
			[6, finishes(LEVEL)]
		];
		for (const told of [back, already, reloaded]) {
			expect(numbersOf(told, told, told)?.time).toBe(6 * 60_000);
		}
	});

	it('name the error met by the most programs, each counted once in a program', () => {
		const open: Told = [0, opens(LEVEL)];
		const numbers = numbersOf(
			[
				[1, runs(LEVEL, 'bump')],
				[2, runs(LEVEL, 'bump')]
			],
			[[1, runs(LEVEL, 'expected-colon', 'expected-colon', 'expected-colon')]],
			[open]
		);
		expect(numbers?.error).toEqual({ section: 'errors', anchor: 'wall-in-the-way' });
	});

	it('count one by one the errors that have only their family, and together those of an entry', () => {
		const open: Told = [0, opens(LEVEL)];
		const colon: Told[] = [
			[1, runs(LEVEL, 'expected-colon')],
			[2, runs(LEVEL, 'expected-colon')]
		];
		const family: Told[] = [
			[1, runs(LEVEL, 'single-quote')],
			[2, runs(LEVEL, 'unclosed-text')],
			[3, runs(LEVEL, 'after-colon')]
		];
		const misspelled: Told[] = [
			[1, runs(LEVEL, 'unknown-name')],
			[2, runs(LEVEL, 'unknown-function')],
			[3, runs(LEVEL, 'unknown-name', 'unknown-function')]
		];
		expect(numbersOf(colon, family, [open])?.error?.anchor).toBe('missing-colon');
		expect(numbersOf(colon, misspelled, [open])?.error?.anchor).toBe('misspelled-name');
	});

	it('name a family when its error met the most has no entry of its own', () => {
		const quote: Told[] = [[1, runs(LEVEL, 'single-quote')]];
		expect(numbersOf(quote, quote, quote)?.error?.anchor).toBe('syntaxerror');
	});

	it('name the same error between two met as often, whatever the order of the files', () => {
		const wall: Told[] = [[1, runs(LEVEL, 'bump')]];
		const colon: Told[] = [[1, runs(LEVEL, 'expected-colon')]];
		const open: Told[] = [[0, opens(LEVEL)]];
		expect(numbersOf(wall, colon, open)?.error).toEqual(numbersOf(open, colon, wall)?.error);
	});

	it('name no error when none was met, a mistake of the application aside', () => {
		const internal: Told[] = [[1, runs(LEVEL, 'internal')]];
		expect(numbersOf(internal, internal, internal)?.error).toBeUndefined();
	});

	it('leave out an event that cannot be read', () => {
		const journals = [1, 2, 3].map((session) => {
			const journal = journalOf(session, doneIn(2));
			return { ...journal, events: [7, { type: 'of-a-later-version' }, ...journal.events] };
		});
		expect(classLevels(journals, [LEVEL]).levels).toMatchObject([{ opened: 3, done: 3 }]);
	});
});

describe('the levels of a class', () => {
	it('are in the order of the path, those opened by fewer than three only counted', () => {
		const journals = [1, 2, 3].map((session) =>
			journalOf(session, [
				[0, opens('sunny-square')],
				[1, opens('first-steps')],
				...(session < 3 ? [[2, opens('the-stairs')] as const] : []),
				[3, opens('sandbox')]
			])
		);
		const path = ['first-steps', 'sunny-square', 'the-stairs', 'christmas-tree'];
		const { levels, fewLevels } = classLevels(journals, path);
		expect(levels.map(({ name }) => name)).toEqual(['first-steps', 'sunny-square']);
		expect(fewLevels).toBe(1);
	});

	it('are none without a journal', () => {
		expect(classLevels([], [LEVEL])).toEqual({ levels: [], fewLevels: 0 });
	});

	it('mark the three that took the most programs for each journal', () => {
		const levels = [2, 9, 4, 1, 7].map((each, place) => ({
			name: `level-${place}`,
			// The level that took the fewest for each took the most of all.
			programs: each * (each === 1 ? 30 : 3),
			opened: each === 1 ? 30 : 3,
			done: 3,
			time: 60_000,
			hints: 0,
			error: undefined
		}));
		expect(hardestLevels(levels)).toEqual(new Set(['level-1', 'level-4', 'level-2']));
	});
});
