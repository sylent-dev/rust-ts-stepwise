// What the walls of a map draw, from their cells: their outline, which their faces and their
// shadow follow, and what marks their cells on their top (see Look of the world in specs.md). The
// reference is the workshop of the tiles, `docs/mockups/tiles/draw-walls.js`. In the units of the
// drawings (geometry.ts).

import type { Point } from '#lib/core/core.ts';
import { CELL, cellsIn, type CellRange, type CellTest } from './geometry.ts';
import { outlineOf, roundedPath } from './outline.ts';

/** The radius of the corners of the walls, the inner ones too. */
const CORNER_RADIUS = 2;

/** The height of the front of a wall above a floor cell: how far its top is raised. */
export const FRONT_HEIGHT = 10;

/** The height of the light rim at the top of a wall below a floor cell. */
export const RIM_HEIGHT = 5;

/** The width of the faint lines between the cells of the walls. */
const CELL_LINE_WIDTH = 1.5;

/** The share of the cells of the walls that keep the color of the walls. */
const PLAIN_SHARE = 0.25;

/** The most that the white or the ink over a cell of the walls shows, from 0 to 1. */
const STRONGEST_SHADE = 0.02;

/**
 * What sets the two random numbers of a cell apart (`randomFor`): whether it keeps the color of the
 * walls, and its shade otherwise. The values of the workshop of the tiles, for the same shades.
 */
const SALTS = { plain: 7, shade: 8 } as const;

/** How far the walls cast their shadow, toward the bottom left: the sun is at the top right, at 45°. */
const SHADOW_LENGTH = 10;

/**
 * How many copies of the walls make their shadow, from their foot to its end: enough for the
 * rounded corners to leave no gap between the walls and their shadow.
 */
const SHADOW_COPIES = 6;

/**
 * How far each copy of the walls that makes their shadow is moved, to the left and as much to the
 * bottom.
 */
export const SHADOW_OFFSETS: readonly number[] = Array.from(
	{ length: SHADOW_COPIES },
	(_, index) => (SHADOW_LENGTH * Math.SQRT1_2 * (index + 1)) / SHADOW_COPIES
);

/** A cell of the walls a little lighter or darker than the others. */
export interface ShadedCell extends Point {
	/** Whether white lies over it, or the ink of the world. */
	lighter: boolean;
	/** How much that white or that ink shows, from 0 to 1. */
	opacity: number;
}

/** What some walls draw. */
export interface Walls {
	/** The outline of each mass of walls, as the path of an SVG. */
	outline: string;
	/** Their cells lighter or darker than the others, where they stand, as if their top weren't raised. */
	shadedCells: ShadedCell[];
	/** The lines between their cells, as a path to fill, where they stand too. */
	cellLines: string;
}

/** The walls of the cells of `range` that pass `test`. */
export function wallsOf(range: CellRange, test: CellTest): Walls {
	const cells = cellsIn(range, test);
	return {
		outline: roundedPath(outlineOf(range, test), CORNER_RADIUS),
		shadedCells: cells.flatMap(shadeOf),
		cellLines: cells.map(cellLine).join('')
	};
}

const ORIGIN: Point = { x: 0, y: 0 };

/** A wall of one cell alone, at the origin, as the legend draws it. */
export const SINGLE_WALL: Walls = wallsOf({ from: ORIGIN, to: ORIGIN }, () => true);

/** The line of a cell of the walls, along its top and its left: together, they make a grid. */
function cellLine({ x, y }: Point): string {
	const inner = CELL - CELL_LINE_WIDTH;
	const start = `M${x * CELL} ${y * CELL}`;
	return `${start}h${CELL}v${CELL_LINE_WIDTH}h${-inner}v${inner}h${-CELL_LINE_WIDTH}Z`;
}

/** A cell of the walls with its shade; nothing for one that keeps the color of the walls. */
function shadeOf(cell: Point): ShadedCell[] {
	if (randomFor(cell, SALTS.plain) <= PLAIN_SHARE) return [];
	/** From -1, the darkest, to 1, the lightest. */
	const shade = 2 * randomFor(cell, SALTS.shade) - 1;
	return [{ ...cell, lighter: shade > 0, opacity: Math.abs(shade) * STRONGEST_SHADE }];
}

/**
 * A number from 0 to 1 that looks random, but depends on the cell and on the salt alone,
 * so that a map always shows the same shades: a hash of 32 bits, with the numbers of the workshop
 * of the tiles (`chance` in `docs/mockups/tiles/colors.js`), where the shades were chosen.
 */
function randomFor({ x, y }: Point, salt: number): number {
	let hash = 0;
	for (const part of [x + 101, y + 57, salt + 13]) {
		hash = Math.imul(hash ^ part, 0x9e3779b1);
		hash = Math.imul(hash ^ (hash >>> 15), 0x85ebca6b);
		hash ^= hash >>> 13;
	}
	return (hash >>> 0) / 2 ** 32;
}
