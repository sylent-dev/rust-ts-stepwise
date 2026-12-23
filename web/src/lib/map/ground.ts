// The ground of a map, what a program never changes: its floor cells, their checkerboard, the
// lines every five cells and the walls (see Look of the world in specs.md). In the units of the
// drawings (geometry.ts).
//
// The core gives a new world at each step of a program. The ground is made from the terrain of the
// world, a text, which is equal from a step to the next: a `$derived` that reads it is made again
// for another map alone, and the map draws its ground once.

import type { Point, World } from '#lib/core/core.ts';
import { CELL, cellsIn, type CellRange, type CellTest } from './geometry.ts';
import { wallsOf, type Walls } from './walls.ts';

/** A rectangle on the map, in the units of the drawings. */
export interface Rect {
	x: number;
	y: number;
	width: number;
	height: number;
}

/** What a map draws of its ground. */
export interface Ground {
	/** Its floor cells, row by row from the top left. */
	floors: Point[];
	/** One floor cell in two, a little darker than the others: the checkerboard. */
	darkerFloors: Rect[];
	/** The lines every five cells, a rectangle for the half of a line that each cell draws. */
	fiveLines: Rect[];
	/** Its walls; nothing on a map without any. */
	walls?: Walls;
}

/** The signs of a terrain, those of a level file. */
const WALL = '#';
const FLOOR = '.';

/** The terrain of a world, as a level file writes it: a row per line, a sign per cell. */
export function terrainOf({ width, cells }: World): string {
	const signs = cells.map(({ type }) => (type === 'wall' ? WALL : FLOOR));
	const rows = Array.from({ length: signs.length / width }, (_, row) =>
		signs.slice(row * width, (row + 1) * width).join('')
	);
	return rows.join('\n');
}

/** The ground of a terrain. */
export function groundOf(terrain: string): Ground {
	const rows = terrain.split('\n');
	const last: Point = { x: (rows[0]?.length ?? 0) - 1, y: rows.length - 1 };
	const floors = cellsIn({ from: { x: 0, y: 0 }, to: last }, ({ x, y }) => rows[y]?.[x] === FLOOR);
	return {
		floors,
		darkerFloors: floors.filter(({ x, y }) => (x + y) % 2 === 0).map(insideFloorLine),
		fiveLines: floors.flatMap((cell) => fiveLinesOf(cell, last)),
		walls: terrain.includes(WALL) ? wallsOnMap(rows, last) : undefined
	};
}

/** The width of the thin line that the drawing of a floor cell has around it. */
const FLOOR_LINE_WIDTH = 1;

/** A floor cell without the thin line around it, which has the same color in every cell. */
function insideFloorLine({ x, y }: Point): Rect {
	const side = CELL - 2 * FLOOR_LINE_WIDTH;
	return {
		x: x * CELL + FLOOR_LINE_WIDTH,
		y: y * CELL + FLOOR_LINE_WIDTH,
		width: side,
		height: side
	};
}

/** How many cells lie between two of the lines that help to count them. */
const LINE_EVERY = 5;

/** The width of such a line: half of it on each side of the border between two cells. */
const FIVE_LINE_WIDTH = 4.5;

/** Whether the cell at `place`, counted from 0 at a border of the map, comes just after a line. */
function isAfterLine(place: number): boolean {
	return place > 0 && place % LINE_EVERY === 0;
}

/** Whether that cell comes just before a line. */
function isBeforeLine(place: number): boolean {
	return place % LINE_EVERY === LINE_EVERY - 1;
}

/**
 * The halves of the lines every five cells that a floor cell draws, along its sides. The lines are
 * counted from the cell at the bottom left, to count the cells more easily, and lie on the floor
 * alone. One whose fifth cell is the last of the map lies half along its border.
 */
function fiveLinesOf({ x, y }: Point, last: Point): Rect[] {
	const half = FIVE_LINE_WIDTH / 2;
	const left = x * CELL;
	const top = y * CELL;
	const fromBottom = last.y - y;
	const lines: Rect[] = [];
	if (isAfterLine(x)) lines.push({ x: left, y: top, width: half, height: CELL });
	if (isBeforeLine(x)) lines.push({ x: left + CELL - half, y: top, width: half, height: CELL });
	if (isAfterLine(fromBottom)) {
		lines.push({ x: left, y: top + CELL - half, width: CELL, height: half });
	}
	if (isBeforeLine(fromBottom)) lines.push({ x: left, y: top, width: CELL, height: half });
	return lines;
}

/**
 * The walls of a map whose last cell, at the bottom right, is `last`. Around the map, a cell is as
 * the nearest one of the map: a wall of the border goes on past it, without a corner nor a face
 * along the border, and the map cuts it. One cell around is enough, larger than a face or a shadow.
 */
function wallsOnMap(rows: readonly string[], last: Point): Walls {
	const isWall: CellTest = ({ x, y }) => rows[clamp(y, last.y)]?.[clamp(x, last.x)] === WALL;
	const mapAndAround: CellRange = { from: { x: -1, y: -1 }, to: { x: last.x + 1, y: last.y + 1 } };
	return wallsOf(mapAndAround, isWall);
}

/** The nearest whole number to `value` from 0 to `last`. */
function clamp(value: number, last: number): number {
	return Math.min(Math.max(value, 0), last);
}
