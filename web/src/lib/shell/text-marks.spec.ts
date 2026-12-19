import { describe, expect, it } from 'vitest';
import { wrongMarks } from './test-support.ts';
import { textMarks } from './text-marks.ts';

describe('textMarks', () => {
	it('tells the code and the names from the text around them', () => {
		expect(textMarks('Each line `forward()` moves it: press **Run** to see it.')).toEqual([
			{ kind: 'text', text: 'Each line ' },
			{ kind: 'code', text: 'forward()' },
			{ kind: 'text', text: ' moves it: press ' },
			{ kind: 'name', text: 'Run' },
			{ kind: 'text', text: ' to see it.' }
		]);
	});

	it('gives a text without marks whole, and nothing for an empty text', () => {
		expect(textMarks('Moves the robot.')).toEqual([{ kind: 'text', text: 'Moves the robot.' }]);
		expect(textMarks('')).toEqual([]);
	});

	it('keeps marks that touch each other apart, at both ends of the text', () => {
		expect(textMarks('`true`**Run**')).toEqual([
			{ kind: 'code', text: 'true' },
			{ kind: 'name', text: 'Run' }
		]);
	});

	// A sign of the language is code, never a mark: `*`, `**` in a piece of code.
	it('keeps the signs of the code in the code, the first mark met winning', () => {
		expect(textMarks('`*` multiplies, `a ** b` too, then **Step**.')).toEqual([
			{ kind: 'code', text: '*' },
			{ kind: 'text', text: ' multiplies, ' },
			{ kind: 'code', text: 'a ** b' },
			{ kind: 'text', text: ' too, then ' },
			{ kind: 'name', text: 'Step' },
			{ kind: 'text', text: '.' }
		]);
	});

	// Double brackets marked a shortcut until the goals said their task alone (2026-12-18).
	it.each([
		['Each line `forward() moves it.'],
		['Press **Run to start.'],
		['Each line `` moves it.'],
		['Press [[move-line-up]] to start.']
	])('leaves a mark open or empty, and double brackets, as it is written: %j', (text) => {
		expect(textMarks(text)).toEqual([{ kind: 'text', text }]);
	});
});

describe('wrongMarks', () => {
	it('finds nothing wrong with code and names that are closed', () => {
		expect(
			wrongMarks('Press **Run**: `forward()` moves it, `*` multiplies, `a > b` too.', 'marks')
		).toBe(undefined);
		expect(wrongMarks('`a[[0]]` is code.', 'marks')).toBe(undefined);
		expect(wrongMarks('Press **Run**: `a ****` is code, not a mark.', 'marks')).toBe(undefined);
	});

	it.each([
		['Each line `forward() moves it.', 'a backtick left open'],
		['Press **Run to start.', 'double asterisks left open'],
		['Press *Run* to start.', 'an asterisk alone, outside the code'],
		['Each line `` moves it.', 'an empty mark'],
		['Press **** to start.', 'an empty mark'],
		['Press [[move-line-up]] to start.', 'double brackets, which mark nothing'],
		['Press [[move-line-up to start.', 'double brackets, which mark nothing'],
		['Press **[[run]]** now.', 'double brackets, which mark nothing'],
		['Each line <code>forward()</code> moves it.', 'HTML'],
		// A name in bold is drawn as it is written: a mark in it would show its signs.
		['Press **Run `x`** now.', 'a mark in a name in bold']
	])('finds what is wrong in %j', (text, wrong) => {
		expect(wrongMarks(text, 'marks')).toBe(wrong);
	});

	it('refuses any mark in a text drawn as it is written', () => {
		expect(wrongMarks('Paint `red`', 'plain')).toBe('a mark in a text drawn as it is written');
		expect(wrongMarks('Press **Run**', 'plain')).toBe('a mark in a text drawn as it is written');
		expect(wrongMarks('Square meters', 'plain')).toBe(undefined);
	});
});
