import { describe, expect, it } from 'vitest';
import {
	cellAt,
	cellsIn,
	halfEnd,
	isInRange,
	paintAt,
	placedFloors,
	scaleAround,
	scaleInCell
} from './geometry.ts';
import { worldOf } from './test-support.ts';

describe('placedFloors', () => {
	it('keeps the floor cells alone, with their places, row by row from the top left', () => {
		const places = placedFloors(worldOf(['.#', '#o', '..'])).map(({ x, y, cell }) => [
			x,
			y,
			cell.item
		]);
		expect(places).toEqual([
			[0, 0, false],
			[1, 1, true],
			[0, 2, false],
			[1, 2, false]
		]);
	});
});

describe('cellAt', () => {
	const world = worldOf(['..#', '.o.']);

	it('finds a cell by its column and its row', () => {
		expect(cellAt(world, { x: 2, y: 0 })).toEqual({ type: 'wall' });
		expect(cellAt(world, { x: 1, y: 1 })).toEqual({ type: 'floor', item: true });
	});

	it('finds nothing outside the map, on each side', () => {
		for (const at of [
			{ x: -1, y: 0 },
			{ x: 3, y: 0 },
			{ x: 0, y: -1 },
			{ x: 0, y: 2 }
		]) {
			expect(cellAt(world, at)).toBeUndefined();
		}
	});
});

describe('paintAt', () => {
	it('gives the color of a painted cell, and nothing for another cell', () => {
		const world = worldOf(['..#']);
		world.cells[0] = { type: 'floor', item: false, paint: { color: 'blue', passages: [] } };
		expect(paintAt(world, { x: 0, y: 0 })).toBe('blue');
		expect(paintAt(world, { x: 1, y: 0 })).toBeUndefined();
		expect(paintAt(world, { x: 2, y: 0 })).toBeUndefined();
		expect(paintAt(world, { x: 9, y: 0 })).toBeUndefined();
	});
});

describe('a range of cells', () => {
	const range = { from: { x: -1, y: 0 }, to: { x: 1, y: 1 } };

	it('gives its cells that pass a test, both ends included, row by row', () => {
		expect(cellsIn(range, ({ x, y }) => x !== y)).toEqual([
			{ x: -1, y: 0 },
			{ x: 1, y: 0 },
			{ x: -1, y: 1 },
			{ x: 0, y: 1 }
		]);
	});

	it('holds the cells from one end to the other', () => {
		expect(isInRange(range, { x: -1, y: 0 })).toBe(true);
		expect(isInRange(range, { x: 1, y: 1 })).toBe(true);
		expect(isInRange(range, { x: 2, y: 1 })).toBe(false);
		expect(isInRange(range, { x: 0, y: -1 })).toBe(false);
	});
});

describe('the half of a painted passage', () => {
	it('ends at the border of its cell toward a neighbor painted before it', () => {
		expect(halfEnd('north')).toEqual({ x: 32, y: 0 });
		expect(halfEnd('west')).toEqual({ x: 0, y: 32 });
	});

	it('goes on a little past the border toward a neighbor painted after it, which covers it', () => {
		expect(halfEnd('east')).toEqual({ x: 66, y: 32 });
		expect(halfEnd('south')).toEqual({ x: 32, y: 66 });
	});
});

describe('a drawing at another size', () => {
	it('grows around a point, which stays, with scaleAround', () => {
		expect(scaleAround({ x: 47, y: 27 }, 2)).toBe('translate(47 27) scale(2) translate(-47 -27)');
	});

	it('grows around the middle of its cell with scaleInCell', () => {
		expect(scaleInCell(0.5)).toBe('translate(32 32) scale(0.5) translate(-32 -32)');
	});
});
