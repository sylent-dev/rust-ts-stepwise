import { describe, expect, it } from 'vitest';
import { CELL } from './geometry.ts';
import { groundOf, terrainOf, type Rect } from './ground.ts';
import { worldOf } from './test-support.ts';

describe('terrainOf', () => {
	it('writes the cells of a world as a level file does', () => {
		expect(terrainOf(worldOf(['#.o', '..#']))).toBe('#..\n..#');
	});

	it('is the same text whatever stands on the floor', () => {
		const robot = { position: { x: 1, y: 0 }, direction: 'south', carrying: true } as const;
		expect(terrainOf(worldOf(['o.', '.#'], robot))).toBe(terrainOf(worldOf(['..', '.#'])));
	});
});

describe('the floor', () => {
	it('is every cell but the walls', () => {
		const { floors } = groundOf('#.\n..');
		expect(floors.map(({ x, y }) => `${x},${y}`)).toEqual(['1,0', '0,1', '1,1']);
	});

	it('is darker one cell in two, inside the line around the cell', () => {
		const { darkerFloors } = groundOf('...\n.#.');
		expect(darkerFloors.map(({ x, y }) => [(x - 1) / CELL, (y - 1) / CELL])).toEqual([
			[0, 0],
			[2, 0]
		]);
		expect(darkerFloors[0]).toEqual({ x: 1, y: 1, width: 62, height: 62 });
	});
});

describe('the lines every five cells', () => {
	/** The lines of a map as the cells that draw them and the side each draws. */
	function sides(rows: string[]): string[] {
		return groundOf(rows.join('\n')).fiveLines.map(({ x, y, width, height }: Rect) => {
			const [column, row] = [Math.floor(x / 64), Math.floor(y / 64)];
			const side =
				height === 64 ? (x % 64 === 0 ? 'west' : 'east') : y % 64 === 0 ? 'north' : 'south';
			expect(Math.min(width, height)).toBe(2.25);
			return `${column},${row} ${side}`;
		});
	}

	it('draws a line between the fifth and the sixth columns, half on each', () => {
		expect(sides(['......'])).toEqual(['4,0 east', '5,0 west']);
	});

	it('counts the rows from the bottom', () => {
		const rows = ['.', '.', '.', '.', '.', '.'];
		expect(sides(rows)).toEqual(['0,0 south', '0,1 north']);
	});

	it('lays the line of a fifth cell that ends the map along its border', () => {
		expect(sides(['.....'])).toEqual(['4,0 east']);
		expect(sides(['.', '.', '.', '.', '.'])).toEqual(['0,0 north']);
	});

	it('draws nothing on a wall', () => {
		expect(sides(['....#.'])).toEqual(['5,0 west']);
	});

	it('draws nothing on a map smaller than five cells', () => {
		expect(sides(['....', '....'])).toEqual([]);
	});
});

describe('the walls of a map', () => {
	/** The number of rounded corners of the walls. */
	function corners(terrain: string): number {
		return groundOf(terrain).walls?.outline.match(/A/gu)?.length ?? 0;
	}

	it('are nothing on a map without any', () => {
		expect(groundOf('..\n..').walls).toBeUndefined();
	});

	it('are rounded where they stand on the floor', () => {
		const { walls } = groundOf('...\n.#.\n...');
		expect(walls?.outline).toMatch(/^M64 66A2 2 0 0 1 66 64L/u);
		expect(corners('...\n.#.\n...')).toBe(4);
	});

	it('go on past the border of the map, without a corner nor a face along it', () => {
		// The cell of the border on the left, and the one that goes on past it: no corner at x = 0.
		const { walls } = groundOf('...\n#..\n...');
		expect(walls?.outline).toBe(
			'M-64 66A2 2 0 0 1 -62 64L62 64A2 2 0 0 1 64 66L64 126A2 2 0 0 1 62 128L-62 128A2 2 0 0 1 -64 126Z'
		);
	});

	it('leave the floor of the border open to the edge of the map', () => {
		// The floor of the left border goes on past it, without a wall there.
		expect(corners('.#')).toBe(4);
		expect(groundOf('.#').walls?.outline).toMatch(/^M64 /u);
	});
});
