import { describe, expect, it } from 'vitest';
import { SHADOW_OFFSETS, SINGLE_WALL, wallsOf } from './walls.ts';

/** The cells of a map as large as they can be. */
const LARGEST_MAP = { from: { x: 0, y: 0 }, to: { x: 15, y: 11 } };

/** That map with a wall in every cell. */
const everywhere = wallsOf(LARGEST_MAP, () => true);

describe('wallsOf', () => {
	it('gives a cell the same shade each time, a slight one', () => {
		const again = wallsOf(LARGEST_MAP, () => true);
		expect(again.shadedCells).toEqual(everywhere.shadedCells);
		for (const { opacity } of everywhere.shadedCells) {
			expect(opacity).toBeGreaterThanOrEqual(0);
			expect(opacity).toBeLessThanOrEqual(0.02);
		}
	});

	it('makes some cells lighter, some darker, and leaves the others', () => {
		const lighter = everywhere.shadedCells.filter((shade) => shade.lighter).length;
		const darker = everywhere.shadedCells.length - lighter;
		const plain = 16 * 12 - everywhere.shadedCells.length;
		for (const count of [lighter, darker, plain]) expect(count).toBeGreaterThan(16);
	});

	it('draws the lines of the cells of the walls alone', () => {
		const row = { from: { x: 0, y: 0 }, to: { x: 2, y: 0 } };
		const { cellLines } = wallsOf(row, ({ x }) => x === 1);
		expect(cellLines).toBe('M64 0h64v1.5h-62.5v62.5h-1.5Z');
	});
});

describe('SINGLE_WALL', () => {
	it('is a cell with its four corners', () => {
		expect(SINGLE_WALL.outline.match(/A/gu)).toHaveLength(4);
	});
});

describe('SHADOW_OFFSETS', () => {
	it('goes from the foot of the walls to 10 units at 45°, by steps that the corners hide', () => {
		expect(Math.hypot(SHADOW_OFFSETS.at(-1) ?? 0, SHADOW_OFFSETS.at(-1) ?? 0)).toBeCloseTo(10);
		for (const [index, offset] of SHADOW_OFFSETS.entries()) {
			expect(offset - (SHADOW_OFFSETS[index - 1] ?? 0)).toBeLessThan(2);
		}
	});
});
