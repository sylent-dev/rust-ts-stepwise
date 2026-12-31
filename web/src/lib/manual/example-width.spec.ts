import { describe, expect, it } from 'vitest';
import { codeWidth } from './example-width.ts';

/** A code of one line of `length` characters. */
const line = (length: number) => 'x'.repeat(length);

describe('codeWidth', () => {
	it('holds a longest line of 32 characters beside the map in the drawer, of 35 in a wider text', () => {
		expect(codeWidth(`forward()\n${line(32)}\n`, 'ends')).toBe('short');
		expect(codeWidth(`forward()\n${line(33)}\n`, 'ends')).toBe('medium');
		expect(codeWidth(`forward()\n${line(35)}\n`, 'ends')).toBe('medium');
		expect(codeWidth(`forward()\n${line(36)}\n`, 'ends')).toBe('long');
	});

	it('counts a tab as four spaces', () => {
		expect(codeWidth(`repeat 2:\n\t${line(28)}`, 'ends')).toBe('short');
		expect(codeWidth(`repeat 2:\n\t${line(31)}`, 'ends')).toBe('medium');
		expect(codeWidth(`repeat 2:\n\t${line(32)}`, 'ends')).toBe('long');
	});

	it('counts the numbers of an example with an error, and the cross of one that stops on it', () => {
		expect(codeWidth(line(31), 'refused')).toBe('medium');
		expect(codeWidth(line(32), 'refused')).toBe('long');
		expect(codeWidth(line(27), 'fails')).toBe('short');
		expect(codeWidth(line(28), 'fails')).toBe('medium');
		expect(codeWidth(line(31), 'fails')).toBe('long');
	});

	it('holds a line of a few calls beside the map, not the long condition of return', () => {
		expect(codeWidth('    print(cells + 2, cells - 2)', 'ends')).toBe('short');
		expect(codeWidth('    return here_is(red) or here_is(yellow) or here_is(blue)', 'ends')).toBe(
			'long'
		);
	});
});
