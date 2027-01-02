import { describe, expect, it } from 'vitest';
import { alongKeys, type Key, partOf, pop } from './timeline.ts';

describe('a part of a stretch of time', () => {
	it('goes from 0 to 1, and stays there before and after', () => {
		expect([0, 2, 3, 4, 9].map((time) => partOf([2, 4], time))).toEqual([0, 0, 0.5, 1, 1]);
	});
});

describe('a move that pops', () => {
	it('starts and ends in its place, past it in between', () => {
		expect([pop(0), pop(1)].map((part) => part.toFixed(6))).toEqual(['0.000000', '1.000000']);
		expect(pop(0.6)).toBeGreaterThan(1);
	});
});

describe('a value along its keys', () => {
	const KEYS: Key[] = [
		[0, 0],
		[1, 10],
		[2, 10],
		[3, 4]
	];

	it('goes through each, and stays at the first and at the last', () => {
		expect([-1, 0, 1, 1.5, 2, 3, 8].map((time) => alongKeys(KEYS, time))).toEqual([
			0, 0, 10, 10, 10, 4, 4
		]);
	});

	it('never goes past a key, nor back on its way', () => {
		const values = Array.from({ length: 101 }, (_, index) => alongKeys(KEYS, index / 100));
		expect(Math.max(...values)).toBe(10);
		expect([...values].sort((a, b) => a - b)).toEqual(values);
	});

	it('goes through a key of its way without stopping', () => {
		const keys: Key[] = [
			[0, 0],
			[1, 10],
			[2, 20]
		];
		const around = alongKeys(keys, 1.001) - alongKeys(keys, 0.999);
		expect(around / 0.002).toBeCloseTo(10, 1);
	});
});
