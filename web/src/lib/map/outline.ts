// The outline of a set of cells, as one path with rounded corners: the walls that touch are one
// mass (see Look of the world in specs.md), which their faces and their shadow follow (walls.ts).
// In the units of the drawings (geometry.ts).

import type { Point } from '#lib/core/core.ts';
import { CELL, cellsIn, isInRange, type CellRange, type CellTest } from './geometry.ts';

/** A side of a cell that the outline follows, from a corner of the cell to the next, in cells. */
interface Side {
	from: Point;
	to: Point;
}

/** The sides that no loop has taken yet, by the corner they start at (`cornerKey`). */
type RemainingSides = Map<string, Side[]>;

function cornerKey({ x, y }: Point): string {
	return `${x},${y}`;
}

/**
 * The sides of the cells of `range` that pass `test` and that no such cell beside them covers,
 * each with its cell on the right.
 */
function outerSides(range: CellRange, test: CellTest): RemainingSides {
	const isCovered: CellTest = (cell) => isInRange(range, cell) && test(cell);
	const sides: RemainingSides = new Map();
	function add(from: Point, to: Point): void {
		const key = cornerKey(from);
		sides.set(key, [...(sides.get(key) ?? []), { from, to }]);
	}
	for (const { x, y } of cellsIn(range, test)) {
		const topLeft = { x, y };
		const topRight = { x: x + 1, y };
		const bottomRight = { x: x + 1, y: y + 1 };
		const bottomLeft = { x, y: y + 1 };
		if (!isCovered({ x, y: y - 1 })) add(topLeft, topRight);
		if (!isCovered({ x: x + 1, y })) add(topRight, bottomRight);
		if (!isCovered({ x, y: y + 1 })) add(bottomRight, bottomLeft);
		if (!isCovered({ x: x - 1, y })) add(bottomLeft, topLeft);
	}
	return sides;
}

/** Which way the outline turns from a side to the next: right above 0, left under 0, straight at 0. */
function turnBetween(side: Side, next: Side): number {
	return (
		(side.to.x - side.from.x) * (next.to.y - next.from.y) -
		(side.to.y - side.from.y) * (next.to.x - next.from.x)
	);
}

/** Takes the side that starts at a corner, the first in `order` when two do; nothing without any. */
function takeSideFrom(
	sides: RemainingSides,
	corner: string,
	order: (a: Side, b: Side) => number = () => 0
): Side | undefined {
	const [taken, ...remaining] = (sides.get(corner) ?? []).toSorted(order);
	if (remaining.length > 0) sides.set(corner, remaining);
	else sides.delete(corner);
	return taken;
}

/**
 * Takes the side that follows `side`; nothing once its loop is closed. Where two cells touch by a
 * corner alone, two sides start there: the one on the left goes on around the other cell, so that
 * the two stay joined.
 */
function takeSideAfter(sides: RemainingSides, side: Side): Side | undefined {
	return takeSideFrom(
		sides,
		cornerKey(side.to),
		(a, b) => turnBetween(side, a) - turnBetween(side, b)
	);
}

/** Takes the sides of the loop that starts at a corner, in their order. */
function takeLoop(sides: RemainingSides, corner: string): Side[] {
	const loop: Side[] = [];
	let side = takeSideFrom(sides, corner);
	while (side) {
		loop.push(side);
		side = takeSideAfter(sides, side);
	}
	return loop;
}

/** The corners where a loop turns, in the units of the drawings. */
function cornersOf(loop: readonly Side[]): Point[] {
	return loop
		.filter((side, index) => turnBetween(loop.at(index - 1) ?? side, side) !== 0)
		.map(({ from }) => ({ x: from.x * CELL, y: from.y * CELL }));
}

/**
 * The outline of the cells of `range` that pass `test`: its closed loops, those around its holes
 * too, each as the corners where it turns, the cells on its right.
 */
export function outlineOf(range: CellRange, test: CellTest): Point[][] {
	const sides = outerSides(range, test);
	const loops: Point[][] = [];
	// A loop takes every side that starts at its first corner, so that trying each corner once is
	// enough; those that a loop has emptied are gone from the map before their turn.
	for (const corner of sides.keys()) loops.push(cornersOf(takeLoop(sides, corner)));
	return loops;
}

/** The place `length` away from a corner, toward the one before or after it on its loop. */
function placeToward(corner: Point, neighbor: Point, length: number): string {
	const x = corner.x + Math.sign(neighbor.x - corner.x) * length;
	const y = corner.y + Math.sign(neighbor.y - corner.y) * length;
	return `${x} ${y}`;
}

/**
 * The loops of an outline as the path of an SVG, each corner an arc of `radius`, those that stick
 * out as the inner ones.
 */
export function roundedPath(loops: readonly Point[][], radius: number): string {
	return loops
		.map((corners) => {
			const arcs = corners.map((corner, index) => {
				const before = corners.at(index - 1) ?? corner;
				const after = corners[(index + 1) % corners.length] ?? corner;
				const turn = turnBetween({ from: before, to: corner }, { from: corner, to: after });
				// The arc of an SVG goes clockwise with a sweep of 1: on the right, as the outline.
				const sweep = turn > 0 ? 1 : 0;
				const start = placeToward(corner, before, radius);
				const end = placeToward(corner, after, radius);
				return `${start}A${radius} ${radius} 0 0 ${sweep} ${end}`;
			});
			return `M${arcs.join('L')}Z`;
		})
		.join('');
}
