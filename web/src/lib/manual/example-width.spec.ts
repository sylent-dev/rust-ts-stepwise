import { describe, expect, it } from 'vitest';
import { isLong } from './example-width.ts';

/** A code of one line of `length` characters. */
const line = (length: number) => 'x'.repeat(length);

describe('isLong', () => {
	it('holds a longest line of 35 characters beside the map', () => {
		expect(isLong(`forward()\n${line(35)}\n`, 'ends')).toBe(false);
		expect(isLong(`forward()\n${line(36)}\n`, 'ends')).toBe(true);
	});

	it('counts a tab as four spaces', () => {
		expect(isLong(`repeat 2:\n\t${line(31)}`, 'ends')).toBe(false);
		expect(isLong(`repeat 2:\n\t${line(32)}`, 'ends')).toBe(true);
	});

	it('counts the numbers of an example with an error, and the cross of one that stops on it', () => {
		expect(isLong(line(31), 'refused')).toBe(false);
		expect(isLong(line(32), 'refused')).toBe(true);
		expect(isLong(line(30), 'fails')).toBe(false);
		expect(isLong(line(31), 'fails')).toBe(true);
	});

	it('holds a line of a few calls beside the map, not the long condition of return', () => {
		expect(isLong('    print(cells + 2, cells - 2)', 'ends')).toBe(false);
		expect(isLong('    return here_is(red) or here_is(yellow) or here_is(blue)', 'ends')).toBe(
			true
		);
	});
});
