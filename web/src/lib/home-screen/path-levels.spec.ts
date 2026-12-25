import { describe, expect, it } from 'vitest';
import type { Progress } from '#lib/progress/progress.ts';
import { level } from '#lib/progress/test-support.ts';
import {
	everyDone,
	firstChosen,
	paintedPlaces,
	romanNumeral,
	squaresPassed,
	stoneState
} from './path-levels.ts';

const LEVELS = ['first', 'second', 'third', 'fourth'];

/** The progress of these levels done, by their stable names. */
function done(...names: string[]): Progress {
	return new Map(names.map((name) => [name, level({ 1: 'forward()\n' }, true)]));
}

describe('the state of a stone', () => {
	it('is done, open or locked as its level', () => {
		const progress = done('first');
		expect(LEVELS.map((_, index) => stoneState(progress, LEVELS, index + 1))).toStrictEqual([
			'done',
			'open',
			'locked',
			'locked'
		]);
	});

	it('is open for a level after a level done, a level not done before them', () => {
		const progress = done('first', 'third');
		expect(LEVELS.map((_, index) => stoneState(progress, LEVELS, index + 1))).toStrictEqual([
			'done',
			'open',
			'done',
			'open'
		]);
	});
});

describe('the squares of a level', () => {
	const SQUARE = 'repeat 4:\n    forward()\n';

	it('are teal for the maps that the code of the level has passed', () => {
		const partial = level({ 1: SQUARE, 2: 'forward()\n' });
		expect(squaresPassed(partial, SQUARE, 3)).toStrictEqual(new Set([1]));
	});

	it('are all teal for a level done, even once its code has changed', () => {
		const finished = level({ 1: SQUARE, 2: SQUARE }, true);
		expect(squaresPassed(finished, 'forward()\n', 2)).toStrictEqual(new Set([1, 2]));
	});
});

describe('a chapter done', () => {
	it('has every level done', () => {
		expect(everyDone(done('first', 'second'), ['first', 'second'])).toBe(true);
		expect(everyDone(done('first', 'third'), ['first', 'second'])).toBe(false);
	});

	it('is not done once a level is only started', () => {
		const progress = new Map([['first', level({ 1: 'forward()\n' })]]);
		expect(everyDone(progress, ['first'])).toBe(false);
	});
});

describe('the path painted', () => {
	it('reaches the last level open', () => {
		expect(paintedPlaces(new Map(), LEVELS)).toBe(1);
		expect(paintedPlaces(done('first', 'second'), LEVELS)).toBe(3);
		expect(paintedPlaces(done('first', 'third'), LEVELS)).toBe(4);
	});

	it('goes on to the licence once every level is done, not once a code has opened them all', () => {
		expect(paintedPlaces(done(...LEVELS), LEVELS)).toBe(5);
		const opened = new Map([['fourth', level({}, false, false, { openedByCode: true })]]);
		expect(paintedPlaces(opened, LEVELS)).toBe(4);
		const left = new Map([...done('first', 'second', 'third'), ...opened]);
		expect(paintedPlaces(left, LEVELS)).toBe(4);
	});
});

describe('the level chosen as the screen opens', () => {
	it('is the last level open that isn’t done', () => {
		expect(firstChosen(new Map(), LEVELS)).toBe(1);
		expect(firstChosen(done('first', 'second'), LEVELS)).toBe(3);
		// A later version added the second level, before the third that the learner did.
		expect(firstChosen(done('first', 'third'), LEVELS)).toBe(4);
	});

	it('is the level opened by a code, the levels before it left to play', () => {
		const opened = new Map([['third', level({}, false, false, { openedByCode: true })]]);
		expect(firstChosen(opened, LEVELS)).toBe(3);
		expect(firstChosen(new Map([...opened, ...done('first')]), LEVELS)).toBe(3);
	});

	it('is the level after a level opened by a code, once it is done', () => {
		const opened = new Map([
			['second', level({ 1: 'forward()\n' }, true, false, { openedByCode: true })]
		]);
		expect(firstChosen(opened, LEVELS)).toBe(3);
	});

	it('is the last level once every level is done', () => {
		expect(firstChosen(done(...LEVELS), LEVELS)).toBe(4);
	});
});

describe('the number of a chapter', () => {
	it('is written in Roman numerals', () => {
		expect([1, 4, 9, 11, 14, 39, 40, 99].map(romanNumeral)).toStrictEqual([
			'I',
			'IV',
			'IX',
			'XI',
			'XIV',
			'XXXIX',
			'XL',
			'XCIX'
		]);
	});
});
