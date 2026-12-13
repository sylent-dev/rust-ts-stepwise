import { describe, expect, it } from 'vitest';
import { loadTestCore } from '#lib/core/test-support.ts';
import { lookUpAt } from './look-up.ts';
import { manualPath } from './manual-link.ts';

loadTestCore();

/**
 * The address of the place that F1 opens on the line `marked`, the cursor where `|` stands;
 * `undefined` when nothing is looked up.
 */
function lookUp(marked: string): string | undefined {
	const at = marked.indexOf('|');
	const place = lookUpAt(marked.replace('|', ''), at);
	return place && manualPath(place);
}

describe('lookUpAt', () => {
	it('opens a built-in function at its entry, the cursor in it or just after it', () => {
		expect(lookUp('    |forward()')).toBe('manual/commands#forward');
		expect(lookUp('    for|ward()')).toBe('manual/commands#forward');
		expect(lookUp('    forward|()')).toBe('manual/commands#forward');
		expect(lookUp('start_painting(r|ed)')).toBe('manual/commands#red');
	});

	it('opens a keyword, true and false at their places', () => {
		expect(lookUp('rep|eat 4:')).toBe('manual/loops#repeat');
		expect(lookUp('while not| front_is_clear():')).toBe('manual/conditions#and-or-not');
		expect(lookUp('let done = tr|ue')).toBe('manual/conditions#true-and-false');
		expect(lookUp('let| sides = 0')).toBe('manual/variables#let');
	});

	it('finds the word at the cursor after an emoji, which counts two units of a text', () => {
		expect(lookUp('print("🤖") o|r true')).toBe('manual/conditions#and-or-not');
	});

	it('opens else if from either of its words, and else alone at its own place', () => {
		expect(lookUp('el|se if x > 1:')).toBe('manual/conditions#else-if');
		expect(lookUp('else i|f x > 1:')).toBe('manual/conditions#else-if');
		expect(lookUp('els|e:')).toBe('manual/conditions#else');
	});

	it('opens an operator and =, the cursor before or after its sign', () => {
		expect(lookUp('let a = b |% 2')).toBe('manual/variables#computing');
		expect(lookUp('if a =|= b:')).toBe('manual/conditions#comparisons');
		expect(lookUp('sides |= sides + 1')).toBe('manual/variables#changing-a-value');
	});

	it('prefers the stretch that the cursor is in to the one that ends at it', () => {
		expect(lookUp('let a = b|+1')).toBe('manual/variables#computing');
		expect(lookUp('print(|steps)')).toBeUndefined();
	});

	it('opens a comment by its # alone', () => {
		expect(lookUp('|# Paint a square')).toBe('manual/your-first-program#comments');
		expect(lookUp('forward()  #| go')).toBe('manual/your-first-program#comments');
		expect(lookUp('# Paint |a square')).toBeUndefined();
	});

	it('looks up nothing on a name, a function of the program, a number, a text or a blank', () => {
		expect(lookUp('let si|des = 0')).toBeUndefined();
		expect(lookUp('paint_si|de(3)')).toBeUndefined();
		expect(lookUp('repeat 4|:')).toBeUndefined();
		expect(lookUp('print("He|llo")')).toBeUndefined();
		expect(lookUp('forward(|)')).toBeUndefined();
		expect(lookUp('|')).toBeUndefined();
		expect(lookUp('  |  forward()')).toBeUndefined();
	});
});
