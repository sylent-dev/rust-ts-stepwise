// What the map draws on the ground besides the drawings of the world elements, from its cells
// alone: the shades of the floor, the lines every five cells and the walls (see Look of the world
// in specs.md). In the units of the drawings (geometry.ts).
//
// The ground of a map never changes while a program runs, when the core gives a new world at each
// step: it is made from the terrain, a text, the same for two worlds of the same map, so that the
// map draws it once.

import type { Point, World } from '#lib/core/core.ts';
import { CELL } from './geometry.ts';
import type { Inside } from './outline.ts';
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
	/** The floor cells a little darker than the others, one in two, as a checkerboard. */
	darker: Rect[];
	/** The lines every five cells. */
	fiveLines: Rect[];
	/** Its walls, or nothing on a map without any. */
	walls?: Walls;
}

/** The terrain of a world, as a level file writes it: a row per line, `#` a wall, `.` a floor. */
export function terrainOf({ width, cells }: World): string {
	return cells
		.map((cell, index) => {
			const sign = cell.type === 'wall' ? '#' : '.';
			return index > 0 && index % width === 0 ? `\n${sign}` : sign;
		})
		.join('');
}

/** The ground of a terrain. */
export function groundOf(terrain: string): Ground {
	const rows = terrain.split('\n');
	const [width, height] = [rows[0]?.length ?? 0, rows.length];
	const floors = rows.flatMap((row, y) =>
		Array.from({ length: width }, (_, x) => ({ x, y })).filter(({ x }) => row[x] === '.')
	);
	return {
		floors,
		darker: floors.filter(({ x, y }) => (x + y) % 2 === 0).map(insideLine),
		fiveLines: fiveLines(floors, height),
		walls: terrain.includes('#') ? wallsOnMap(rows, width, height) : undefined
	};
}

/** A floor cell inside the thin line around it, one unit wide, which keeps its color. */
function insideLine({ x, y }: Point): Rect {
	return { x: x * CELL + 1, y: y * CELL + 1, width: CELL - 2, height: CELL - 2 };
}

/**
 * The walls of a map. A wall on its border goes on past it, where the map is cut: outside the map,
 * a cell is as the nearest one of the map. One cell is enough for the faces and the shadow.
 */
function wallsOnMap(rows: readonly string[], width: number, height: number): Walls {
	const inside: Inside = (x, y) => rows[within(y, height)]?.[within(x, width)] === '#';
	return wallsOf(inside, { from: { x: -1, y: -1 }, to: { x: width, y: height } });
}

/** The nearest of `count` places to `place`, from 0. */
function within(place: number, count: number): number {
	return Math.min(Math.max(place, 0), count - 1);
}

/** The width of a line every five cells: half of it on each side of the edge between two cells. */
const LINE_WIDTH = 4.5;

/**
 * The lines every five cells, counted from the cell at the bottom left, to count the cells more
 * easily: drawn on the floor only, each cell drawing its half of a line along its edge. A line
 * whose fifth cell is the last of the map lies half along its border.
 */
function fiveLines(floors: readonly Point[], height: number): Rect[] {
	const half = LINE_WIDTH / 2;
	return floors.flatMap(({ x, y }) => {
		const left = x * CELL;
		const top = y * CELL;
		const fromBottom = height - 1 - y;
		const rects: Rect[] = [];
		if (x > 0 && x % 5 === 0) rects.push({ x: left, y: top, width: half, height: CELL });
		if (x % 5 === 4) rects.push({ x: left + CELL - half, y: top, width: half, height: CELL });
		if (fromBottom > 0 && fromBottom % 5 === 0) {
			rects.push({ x: left, y: top + CELL - half, width: CELL, height: half });
		}
		if (fromBottom % 5 === 4) rects.push({ x: left, y: top, width: CELL, height: half });
		return rects;
	});
}
