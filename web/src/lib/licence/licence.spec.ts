import { describe, expect, it } from 'vitest';
import { NO_PROGRESS, type Progress } from '#lib/progress/progress.ts';
import { level } from '#lib/progress/test-support.ts';
import { earnedLicence } from './licence.ts';

/** The levels of the tests, in two chapters. */
const LEVELS = [
	{ name: 'first-steps', chapter: 'start' },
	{ name: 'big-waves', chapter: 'start' },
	{ name: 'small-waves', chapter: 'repeat' }
];

/** A progress where the levels of these names are done. */
function doneWith(...names: string[]): Progress {
	return new Map(names.map((name) => [name, level({ 1: 'forward()\n' }, true)]));
}

/** Early in the morning of 5 January, on the clock of the learner. */
const NOW = new Date(2027, 0, 5, 0, 30);

describe('the licence', () => {
	it('is earned once every level is done, with the day and the counts of that day', () => {
		const progress = doneWith('small-waves', 'first-steps', 'big-waves');
		expect(earnedLicence(LEVELS, progress, NOW)).toEqual({
			earned: { year: '2027', month: '01', day: '05' },
			levels: 3,
			chapters: 2,
			name: ''
		});
	});

	it('is the day of the learner until the last minute, whatever the time zone', () => {
		const progress = doneWith('first-steps', 'big-waves', 'small-waves');
		const lastMinute = new Date(2026, 11, 31, 23, 59);
		expect(earnedLicence(LEVELS, progress, lastMinute)?.earned).toEqual({
			year: '2026',
			month: '12',
			day: '31'
		});
	});

	it('is not earned while a level is left, opened by its code or not', () => {
		const progress = new Map([
			...doneWith('first-steps', 'big-waves'),
			['small-waves', level({}, false, true, { openedByCode: true })]
		]);
		expect(earnedLicence(LEVELS, progress, NOW)).toBeUndefined();
		expect(earnedLicence(LEVELS, doneWith('first-steps'), NOW)).toBeUndefined();
		expect(earnedLicence(LEVELS, NO_PROGRESS, NOW)).toBeUndefined();
	});

	it('is not earned in a game without a level', () => {
		expect(earnedLicence([], NO_PROGRESS, NOW)).toBeUndefined();
	});
});
