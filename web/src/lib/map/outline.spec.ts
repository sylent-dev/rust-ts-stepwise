import { describe, expect, it } from 'vitest';
import { CELL } from './geometry.ts';
import { outlineOf, roundedPath } from './outline.ts';

/** The outline of the cells `#` of some rows, each loop as its corners in cells. */
function loopsOf(rows: readonly string[]): string[] {
	const range = { from: { x: 0, y: 0 }, to: { x: (rows[0]?.length ?? 0) - 1, y: rows.length - 1 } };
	return outlineOf(range, ({ x, y }) => rows[y]?.[x] === '#').map((loop) =>
		loop.map(({ x, y }) => `${x / CELL},${y / CELL}`).join(' ')
	);
}

describe('outlineOf', () => {
	it('goes around a cell with the cell on its right', () => {
		expect(loopsOf(['#'])).toEqual(['0,0 1,0 1,1 0,1']);
	});

	it('goes around the cells that touch as one, turning at their corners alone', () => {
		expect(loopsOf(['###', '#..'])).toEqual(['0,0 3,0 3,1 1,1 1,2 0,2']);
	});

	it('goes around each mass on its own, and around a hole the other way', () => {
		expect(loopsOf(['#.#'])).toEqual(['0,0 1,0 1,1 0,1', '2,0 3,0 3,1 2,1']);
		expect(loopsOf(['###', '#.#', '###'])).toEqual(['0,0 3,0 3,3 0,3', '2,1 1,1 1,2 2,2']);
	});

	it('keeps two cells that touch by a corner alone in one loop', () => {
		expect(loopsOf(['#.', '.#'])).toEqual(['0,0 1,0 1,1 2,1 2,2 1,2 1,1 0,1']);
		expect(loopsOf(['.#', '#.'])).toEqual(['1,0 2,0 2,1 1,1 1,2 0,2 0,1 1,1']);
	});

	it('is nothing without a cell', () => {
		expect(loopsOf(['..'])).toEqual([]);
	});
});

describe('roundedPath', () => {
	const square = [
		{ x: 0, y: 0 },
		{ x: 64, y: 0 },
		{ x: 64, y: 64 },
		{ x: 0, y: 64 }
	];

	it('rounds each corner, from the side before it to the one after', () => {
		expect(roundedPath([square], 2)).toBe(
			'M0 2A2 2 0 0 1 2 0L62 0A2 2 0 0 1 64 2L64 62A2 2 0 0 1 62 64L2 64A2 2 0 0 1 0 62Z'
		);
	});

	it('rounds an inner corner the other way', () => {
		const range = { from: { x: 0, y: 0 }, to: { x: 1, y: 1 } };
		const corner = outlineOf(range, ({ x, y }) => x === 0 || y === 0);
		expect(roundedPath(corner, 2)).toContain('L66 64A2 2 0 0 0 64 66L');
	});

	it('draws each loop as a shape of its own', () => {
		expect(roundedPath([square, square], 2).match(/M/gu)).toHaveLength(2);
		expect(roundedPath([], 2)).toBe('');
	});
});
