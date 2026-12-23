// Where things stand on the map, in the units of the drawings of the world elements: a cell is
// 64 units wide, as each drawing (see Look of the world in specs.md). The map scales them all to
// the size of its cells.

import type { Cell, Color, Direction, Point, World } from '#lib/core/core.ts';

/** The side of a cell, in the units of the drawings. */
export const CELL = 64;

/** The middle of a cell, from its top left corner. */
export const MIDDLE = CELL / 2;

/** The width of a stroke of paint, 28/64 of a cell. */
export const STROKE = 28;

/** The neighbor of a cell in each direction, as a column and a row from that cell. */
export const STEPS: Readonly<Record<Direction, Point>> = {
	north: { x: 0, y: -1 },
	east: { x: 1, y: 0 },
	south: { x: 0, y: 1 },
	west: { x: -1, y: 0 }
};

/**
 * How far a half of a painted passage goes on past the border of its cell, under the half of its
 * neighbor: about a pixel on the smallest cells (34 pixels, the sandbox in a window of 1280 by 720).
 */
const UNDER_NEIGHBOR = 2;

/**
 * Where the half of a passage toward `direction` ends, from the top left corner of its cell: at the
 * border, or a little past it toward the east and the south, under the half of the neighbor, since
 * the cells are painted row by row from the top left. Without it, the floor would show as a light
 * line across the paint where the border falls between two pixels of the screen (a zoom of 125 or
 * 150 %), each half covering a part of the pixel alone.
 */
export function halfEnd(direction: Direction): Point {
	const { x, y } = STEPS[direction];
	const length = x > 0 || y > 0 ? MIDDLE + UNDER_NEIGHBOR : MIDDLE;
	return { x: MIDDLE + length * x, y: MIDDLE + length * y };
}

/** A floor cell, which may hold a paint and an item. */
export type Floor = Extract<Cell, { type: 'floor' }>;

/** A floor cell with its place. */
export interface PlacedFloor extends Point {
	cell: Floor;
}

/** The floor cells of a world with their places, row by row from the top left. */
export function placedFloors({ width, cells }: World): PlacedFloor[] {
	return cells.flatMap((cell, index) =>
		cell.type === 'floor' ? [{ x: index % width, y: Math.floor(index / width), cell }] : []
	);
}

/** The cell at a place, or nothing outside the map, which counts as a wall. */
export function cellAt(world: World, { x, y }: Point): Cell | undefined {
	const inside = x >= 0 && y >= 0 && x < world.width && y < world.height;
	return inside ? world.cells[y * world.width + x] : undefined;
}

/** The color of the paint of the cell at a place, if it has some. */
export function paintAt(world: World, at: Point): Color | undefined {
	const cell = cellAt(world, at);
	return cell?.type === 'floor' ? cell.paint?.color : undefined;
}

/** Some cells of a grid, from one to another, both included. */
export interface CellRange {
	from: Point;
	to: Point;
}

/** Whether a cell, given by its place, is one of those looked for. */
export type CellTest = (cell: Point) => boolean;

/** The cells of a range that pass a test, row by row from the top left. */
export function cellsIn({ from, to }: CellRange, test: CellTest): Point[] {
	const cells: Point[] = [];
	for (let y = from.y; y <= to.y; y += 1) {
		for (let x = from.x; x <= to.x; x += 1) {
			if (test({ x, y })) cells.push({ x, y });
		}
	}
	return cells;
}

/** Whether a cell is in a range. */
export function isInRange({ from, to }: CellRange, { x, y }: Point): boolean {
	return x >= from.x && y >= from.y && x <= to.x && y <= to.y;
}

/** The transform of an SVG that gives a drawing `size` times its size around a point, which stays. */
export function scaleAround({ x, y }: Point, size: number): string {
	return `translate(${x} ${y}) scale(${size}) translate(${-x} ${-y})`;
}

/** The transform of an SVG that gives a drawing `size` times its size, in the middle of its cell. */
export function scaleInCell(size: number): string {
	return scaleAround({ x: MIDDLE, y: MIDDLE }, size);
}
