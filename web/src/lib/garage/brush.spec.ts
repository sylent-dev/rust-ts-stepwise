import { describe, expect, it } from 'vitest';
import { cutAt } from './brush.ts';
import type { Point } from './solids.ts';

const SQUARE: Point[] = [
	[0, 0, 0],
	[10, 0, 0],
	[10, 0, 10],
	[0, 0, 10]
];

describe('a shape cut by a plane across the way of the robot', () => {
	it('keeps what is in front of it, up to the plane', () => {
		expect(cutAt(SQUARE, 4)).toEqual([
			[10, 0, 4],
			[10, 0, 10],
			[0, 0, 10],
			[0, 0, 4]
		]);
	});

	it('is whole in front of the plane, and gone behind it', () => {
		expect(cutAt(SQUARE, -1)).toEqual(SQUARE);
		expect(cutAt(SQUARE, 11)).toEqual([]);
	});
});
