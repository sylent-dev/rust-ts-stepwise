import { describe, expect, it } from 'vitest';
import { classifyLine } from '#lib/core/core.ts';
import { loadTestCore } from '#lib/core/test-support.ts';
import { wordPlaceAt } from './look-up.ts';
import { manualPath } from './manual-link.ts';

loadTestCore();

/**
 * The address of the place in the manual of the stretch of `marked` that holds the character
 * after `|`; `undefined` when it is no word of the language.
 */
function placeAt(marked: string): string | undefined {
	const at = marked.indexOf('|');
	const line = marked.replace('|', '');
	const stretches = classifyLine(line);
	const index = stretches.findIndex(({ from, to }) => from <= at && at < to);
	const place = wordPlaceAt(line, stretches, index);
	return place && manualPath(place);
}

describe('wordPlaceAt', () => {
	it('places a built-in function and a color at their entries', () => {
		expect(placeAt('    for|ward()')).toBe('manual/commands#forward');
		expect(placeAt('start_painting(r|ed)')).toBe('manual/commands#red');
	});

	it('places a keyword, true and false at their places', () => {
		expect(placeAt('rep|eat 4:')).toBe('manual/loops#repeat');
		expect(placeAt('while |not front_is_clear():')).toBe('manual/conditions#and-or-not');
		expect(placeAt('let done = tr|ue')).toBe('manual/conditions#true-and-false');
		expect(placeAt('l|et sides = 0')).toBe('manual/variables#let');
	});

	it('places else if from either of its words, and else alone at its own place', () => {
		expect(placeAt('el|se if x > 1:')).toBe('manual/conditions#else-if');
		expect(placeAt('else |if x > 1:')).toBe('manual/conditions#else-if');
		expect(placeAt('els|e:')).toBe('manual/conditions#else');
	});

	it('places an operator and =', () => {
		expect(placeAt('let a = b |% 2')).toBe('manual/variables#computing');
		expect(placeAt('if a =|= b:')).toBe('manual/conditions#comparisons');
		expect(placeAt('sides |= sides + 1')).toBe('manual/variables#changing-a-value');
	});

	it('places a comment, from any of its characters', () => {
		expect(placeAt('|# Paint a square')).toBe('manual/your-first-program#comments');
		expect(placeAt('# Paint |a square')).toBe('manual/your-first-program#comments');
	});

	it('places no name, function of the program, number, text nor parenthesis', () => {
		expect(placeAt('let si|des = 0')).toBeUndefined();
		expect(placeAt('paint_si|de(3)')).toBeUndefined();
		expect(placeAt('repeat |4:')).toBeUndefined();
		expect(placeAt('print("He|llo")')).toBeUndefined();
		expect(placeAt('forward|()')).toBeUndefined();
	});
});
