import { describe, expect, it } from 'vitest';
import { ERROR_PLACES } from '#lib/manual/error-places.ts';
import { placeOf } from '#lib/manual/manual-link.ts';
import { loadManual } from '#lib/manual/manual.ts';
import { answerText, averageText, errorName, numberText, timeText } from './texts.ts';

describe('what the table writes', () => {
	it('is an average with one digit after the point', () => {
		expect(averageText(6.25)).toBe('6.3');
		expect(averageText(4)).toBe('4.0');
	});

	it('is a time to the second, its seconds in two figures after the minutes', () => {
		expect(timeText(45_400)).toBe('45 s');
		expect(timeText(59_600)).toBe('1 min 00');
		expect(timeText(65_000)).toBe('1 min 05');
		expect(timeText(3_725_000)).toBe('62 min 05');
	});
});

describe('what a point answers', () => {
	it('is what its number counts, one or several', () => {
		expect(answerText({ name: 'programs', value: 912 })).toBe('programs run');
		expect(answerText({ name: 'programs', value: 1 })).toBe('program run');
		expect(numberText(41_370)).toBe('41,370');
	});

	it('is the name that it is about', () => {
		expect(answerText({ name: 'level', value: 118, level: 'first-steps' })).toBe('First steps');
		expect(answerText({ name: 'error', value: 87, family: 'NameError' })).toBe('NameError');
	});
});

describe('the name of an error', () => {
	it('is its family, then the title of its entry in the manual', async () => {
		const manual = await loadManual();
		expect(errorName(manual, { section: 'errors', anchor: 'wall-in-the-way' })).toEqual({
			family: [{ kind: 'code', text: 'RobotError' }],
			title: [expect.objectContaining({ kind: 'text' })]
		});
		expect(errorName(manual, { section: 'errors', anchor: 'typeerror' })).toEqual({
			family: [{ kind: 'code', text: 'TypeError' }],
			title: undefined
		});
	});

	it('is known for every error that the manual explains', async () => {
		const manual = await loadManual();
		const places = Object.values(ERROR_PLACES).filter((place) => place !== undefined);
		for (const place of new Set(places)) {
			expect(errorName(manual, placeOf(place))?.family, place).toMatchObject([{ kind: 'code' }]);
		}
	});

	it('is nothing for a place that the manual does not have', () => {
		expect(errorName([], { section: 'errors', anchor: 'wall-in-the-way' })).toBeUndefined();
	});
});
