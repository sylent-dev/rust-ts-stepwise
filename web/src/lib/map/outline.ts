// The outline of a set of cells, as one path with rounded corners: the walls that touch are one
// mass (see Look of the world in specs.md), which their faces and their shadow follow (walls.ts).
// In the units of the drawings (geometry.ts).

import type { Point } from '#lib/core/core.ts';
import { CELL } from './geometry.ts';

/** Whether a cell is one of those outlined. */
export type Inside = (x: number, y: number) => boolean;

/** Some cells of a grid, from one place to another, both included. */
export interface CellRange {
	from: Point;
	to: Point;
}

/** A side of a cell on the outline, from a corner to the next, in cells. */
interface Edge {
	from: Point;
	to: Point;
}

/** The sides of the outline that nothing has followed yet, by the corner they start at. */
type Edges = Map<string, Edge[]>;

/** The sides of the cells of `range` that no cell beside them covers, the cell on their right. */
function openSides(inside: Inside, { from, to }: CellRange): Edges {
	const covered: Inside = (x, y) =>
		x >= from.x && y >= from.y && x <= to.x && y <= to.y && inside(x, y);
	const edges: Edges = new Map();
	function add(start: Point, end: Point): void {
		const key = `${start.x},${start.y}`;
		edges.set(key, [...(edges.get(key) ?? []), { from: start, to: end }]);
	}
	for (let y = from.y; y <= to.y; y += 1) {
		for (let x = from.x; x <= to.x; x += 1) {
			if (!inside(x, y)) continue;
			const topLeft = { x, y };
			const topRight = { x: x + 1, y };
			const bottomRight = { x: x + 1, y: y + 1 };
			const bottomLeft = { x, y: y + 1 };
			if (!covered(x, y - 1)) add(topLeft, topRight);
			if (!covered(x + 1, y)) add(topRight, bottomRight);
			if (!covered(x, y + 1)) add(bottomRight, bottomLeft);
			if (!covered(x - 1, y)) add(bottomLeft, topLeft);
		}
	}
	return edges;
}

/** Which way the outline turns from a side to the next: above 0 to the right, under 0 to the left. */
function turnBetween(before: Edge, after: Edge): number {
	return (
		(before.to.x - before.from.x) * (after.to.y - after.from.y) -
		(before.to.y - before.from.y) * (after.to.x - after.from.x)
	);
}

/**
 * Takes the side that follows `edge` out of `edges`; nothing once the loop is closed. Where two
 * cells touch by a corner alone, two sides start there: the one on the left goes on around the
 * other cell, so that the two stay joined.
 */
function takeNext(edges: Edges, edge: Edge): Edge | undefined {
	const key = `${edge.to.x},${edge.to.y}`;
	const [next, ...left] = (edges.get(key) ?? []).toSorted(
		(a, b) => turnBetween(edge, a) - turnBetween(edge, b)
	);
	if (left.length > 0) edges.set(key, left);
	else edges.delete(key);
	return next;
}

/** Takes any side out of `edges`, to start a loop from it. */
function takeAny(edges: Edges): Edge | undefined {
	for (const [key, [edge, ...left]] of edges) {
		if (left.length > 0) edges.set(key, left);
		else edges.delete(key);
		return edge;
	}
	return undefined;
}

/**
 * The outline of the cells of `range` that are inside: its closed loops, the holes too, each as
 * the corners where it turns, the cells on its right.
 */
export function outlineOf(inside: Inside, range: CellRange): Point[][] {
	const edges = openSides(inside, range);
	const loops: Point[][] = [];
	for (let first = takeAny(edges); first; first = takeAny(edges)) {
		const loop: Edge[] = [];
		for (let edge: Edge | undefined = first; edge; edge = takeNext(edges, edge)) loop.push(edge);
		loops.push(
			loop
				.filter((edge, index) => turnBetween(loop.at(index - 1) ?? edge, edge) !== 0)
				.map(({ from }) => ({ x: from.x * CELL, y: from.y * CELL }))
		);
	}
	return loops;
}

/** The point `length` away from a corner, toward another one on the same row or column. */
function toward(corner: Point, other: Point, length: number): string {
	const x = corner.x + Math.sign(other.x - corner.x) * length;
	const y = corner.y + Math.sign(other.y - corner.y) * length;
	return `${x} ${y}`;
}

/**
 * The loops of an outline as the path of an SVG, each corner rounded by `radius`, those that stick
 * out as the inner ones.
 */
export function roundedPath(loops: readonly Point[][], radius: number): string {
	return loops
		.map((corners) => {
			const parts = corners.map((corner, index) => {
				const before = corners.at(index - 1) ?? corner;
				const after = corners[(index + 1) % corners.length] ?? corner;
				const right =
					turnBetween({ from: before, to: corner }, { from: corner, to: after }) > 0 ? 1 : 0;
				return `${toward(corner, before, radius)}A${radius} ${radius} 0 0 ${right} ${toward(corner, after, radius)}`;
			});
			return `M${parts.join('L')}Z`;
		})
		.join('');
}
