import { describe, expect, it } from 'vitest';
import { cellAt, paintAt, placedFloors } from './geometry.ts';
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
