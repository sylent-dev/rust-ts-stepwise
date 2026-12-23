import { describe, expect, it } from 'vitest';
import { ONE_WALL, SHADOW_MOVES, wallsOf } from './walls.ts';

/** Every cell a wall, on a map as large as they can be. */
const EVERYWHERE = wallsOf(() => true, { from: { x: 0, y: 0 }, to: { x: 15, y: 11 } });

describe('wallsOf', () => {
	it('gives a cell the same shade each time, a slight one', () => {
		const again = wallsOf(() => true, { from: { x: 0, y: 0 }, to: { x: 15, y: 11 } });
		expect(again.shades).toEqual(EVERYWHERE.shades);
		for (const { opacity } of EVERYWHERE.shades) {
			expect(opacity).toBeGreaterThanOrEqual(0);
			expect(opacity).toBeLessThanOrEqual(0.02);
		}
	});

	it('makes some cells lighter, some darker, and leaves the others', () => {
		const lighter = EVERYWHERE.shades.filter((shade) => shade.lighter).length;
		const darker = EVERYWHERE.shades.length - lighter;
		const plain = 16 * 12 - EVERYWHERE.shades.length;
		for (const count of [lighter, darker, plain]) expect(count).toBeGreaterThan(16);
	});

	it('draws the lines of the cells of the walls alone', () => {
		const { lines } = wallsOf((x) => x === 1, { from: { x: 0, y: 0 }, to: { x: 2, y: 0 } });
		expect(lines).toBe('M64 0h64v1.5h-62.5v62.5h-1.5Z');
	});
});

describe('ONE_WALL', () => {
	it('is a cell with its four corners', () => {
		expect(ONE_WALL.outline.match(/A/gu)).toHaveLength(4);
	});
});

describe('SHADOW_MOVES', () => {
	it('goes from the foot of the walls to 10 units at 45°, by steps that the corners hide', () => {
		expect(Math.hypot(SHADOW_MOVES.at(-1) ?? 0, SHADOW_MOVES.at(-1) ?? 0)).toBeCloseTo(10);
		for (const [index, move] of SHADOW_MOVES.entries()) {
			expect(move - (SHADOW_MOVES[index - 1] ?? 0)).toBeLessThan(2);
		}
	});
});
