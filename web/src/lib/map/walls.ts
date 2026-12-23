// What the walls of a map draw, from their cells: their outline, which their faces and their
// shadow follow, and what marks their cells on their top (see Look of the world in specs.md). The
// reference is the workshop of the tiles, `docs/mockups/tiles/draw-walls.js`. In the units of the
// drawings (geometry.ts).

import type { Point } from '#lib/core/core.ts';
import { CELL } from './geometry.ts';
import { outlineOf, roundedPath, type CellRange, type Inside } from './outline.ts';

/** How much the corners of the walls are rounded, the inner ones too. */
const ROUNDING = 2;

/** The height of the front of a wall above a floor cell: how far its top is raised. */
export const FRONT = 10;

/** The height of the light rim at the top of a wall below a floor cell. */
export const RIM = 5;

/** The width of the faint lines between the cells of the walls. */
const LINE_WIDTH = 1.5;

/** The most that a cell of the walls is lighter or darker than the others. */
const MOST_SHADE = 0.02;

/** The share of the cells of the walls that are neither lighter nor darker. */
const PLAIN_SHARE = 0.25;

/** How far the walls cast their shadow, toward the bottom left: the sun is at the top right, at 45°. */
const SHADOW_LENGTH = 10;

/** How many times the outline is drawn along the shadow, so that it touches the rounded corners. */
const SHADOW_STEPS = 6;

/** A cell of the walls that is a little lighter or darker than the others. */
export interface Shade extends Point {
	lighter: boolean;
	/** How much the white or the ink over it shows, from 0 to 1. */
	opacity: number;
}

/** What the walls draw. */
export interface Walls {
	/** The outline of each mass of walls, as the path of an SVG. */
	outline: string;
	/** Their cells lighter or darker than the others, at their place on the map. */
	shades: Shade[];
	/** The lines between their cells, as the path of an SVG to fill. */
	lines: string;
}

/**
 * A number from 0 to 1 that depends on a cell alone, a different one for each `salt`, so that a
 * cell keeps its shade each time its map is drawn.
 */
function chance({ x, y }: Point, salt: number): number {
	let value = 0;
	for (const part of [x + 101, y + 57, salt + 13]) {
		value = Math.imul(value ^ part, 0x9e3779b1);
		value = Math.imul(value ^ (value >>> 15), 0x85ebca6b);
		value ^= value >>> 13;
	}
	return (value >>> 0) / 0x1_0000_0000;
}

/** The shade of a cell of the walls, if it has one. */
function shadeOf(at: Point): Shade[] {
	if (chance(at, 7) <= PLAIN_SHARE) return [];
	const value = 2 * chance(at, 8) - 1;
	return [{ ...at, lighter: value > 0, opacity: Math.abs(value) * MOST_SHADE }];
}

/** The walls of the cells of `range` that are `inside`. */
export function wallsOf(inside: Inside, range: CellRange): Walls {
	const cells: Point[] = [];
	for (let y = range.from.y; y <= range.to.y; y += 1) {
		for (let x = range.from.x; x <= range.to.x; x += 1) if (inside(x, y)) cells.push({ x, y });
	}
	return {
		outline: roundedPath(outlineOf(inside, range), ROUNDING),
		shades: cells.flatMap(shadeOf),
		// Along the top and the left of each cell, as the lines of a grid.
		lines: cells
			.map(
				({ x, y }) =>
					`M${x * CELL} ${y * CELL}h${CELL}v${LINE_WIDTH}h${LINE_WIDTH - CELL}v${CELL - LINE_WIDTH}h${-LINE_WIDTH}Z`
			)
			.join('')
	};
}

/** A wall of one cell alone, with its corners and its two faces, as the legend draws it. */
export const ONE_WALL: Walls = wallsOf((x, y) => x === 0 && y === 0, {
	from: { x: 0, y: 0 },
	to: { x: 0, y: 0 }
});

/**
 * How far the outline of the walls is moved toward the left, and as much toward the bottom, to
 * draw their shadow, from the foot of the walls to its end. The map draws them all as one shape,
 * so that two of them never make a darker overlap.
 */
export const SHADOW_MOVES: readonly number[] = Array.from(
	{ length: SHADOW_STEPS },
	(_, step) => (SHADOW_LENGTH * Math.SQRT1_2 * (step + 1)) / SHADOW_STEPS
);
