import { describe, expect, it } from 'vitest';
import { BESIDE_MAP_CHARACTERS, exampleWidth } from './example-width.ts';

describe('exampleWidth', () => {
	it('is the length of the longest line', () => {
		expect(exampleWidth('forward()\nturn_left()\n', 'ends')).toBe('turn_left()'.length);
	});

	it('counts a tab as four spaces', () => {
		expect(exampleWidth('repeat 2:\n\tforward()', 'refused')).toBe(4 + 'forward()'.length + 4);
	});

	it('counts the numbers of an example with an error, and the cross of one that stops on it', () => {
		const code = 'repeat 4:\n    forward()';
		expect(exampleWidth(code, 'refused')).toBe(exampleWidth(code, 'ends') + 4);
		expect(exampleWidth(code, 'fails')).toBe(exampleWidth(code, 'ends') + 6);
	});

	it('holds a line of a few calls beside the map, not the long condition of return', () => {
		expect(exampleWidth('    print(cells + 2, cells - 2)', 'ends')).toBeLessThanOrEqual(
			BESIDE_MAP_CHARACTERS
		);
		expect(
			exampleWidth('    return here_is(red) or here_is(yellow) or here_is(blue)', 'ends')
		).toBeGreaterThan(BESIDE_MAP_CHARACTERS);
	});
});
