import { describe, expect, it } from 'vitest';
import { metMost } from './met-most.ts';

const itself = (one: string) => one;

describe('what a class met the most', () => {
	it('is given every time it was met', () => {
		expect(metMost(['b', 'a', 'b', 'c', 'b', 'a'], itself)).toEqual(['b', 'b', 'b']);
	});

	it('is the first by its name between two, whatever the order of the files', () => {
		expect(metMost(['b', 'a'], itself)).toEqual(['a']);
		expect(metMost(['a', 'b'], itself)).toEqual(['a']);
	});

	it('is nothing when the class met nothing', () => {
		expect(metMost([], itself)).toEqual([]);
	});
});
