// The shapes that the paint is drawn with, one for each color, in the units of the drawings (see
// Map in specs.md): the round middles of its cells and their halves of painted passages.

import type { Color, Direction, Point } from '#lib/core/core.ts';
import { CELL, MIDDLE, STEPS, STROKE } from './geometry.ts';
import type { PaintPart } from './paint-motion.ts';

/** The paint of one color: the outline of its shape, as the path of an SVG. */
export interface PaintShape {
	color: Color;
	outline: string;
}

/**
 * How far a half of a passage goes on under the half that it meets, when that one is drawn after
 * it. Without it, the floor would show as a light line across the paint where the border of the
 * cells falls between two pixels of the screen (a zoom of 125 or 150 %), each half covering a part
 * of the pixel alone. It is about a pixel on the cells of the sandbox (34 pixels, in a window of
 * 1280 by 720).
 */
const UNDER_NEIGHBOR = 2;

/**
 * The width of that end, inside the edges of the stroke: the smooth edges of the two halves, one
 * over the other, would show as a darker dot.
 */
const UNDER_WIDTH = STROKE - 4;

/** The middle of a cell as a disk, clockwise as the bands, so that their overlap stays filled. */
function middleOf({ x, y }: Point): string {
	const radius = STROKE / 2;
	const left = x * CELL + MIDDLE - radius;
	const arc = `a${radius} ${radius} 0 0 1`;
	return `M${left} ${y * CELL + MIDDLE}${arc} ${STROKE} 0${arc} ${-STROKE} 0z`;
}

/** A band from the middle of a cell toward `side`, clockwise. */
function bandOf({ x, y }: Point, side: Direction, length: number, width: number): string {
	const step = STEPS[side];
	const reach = { x: step.x * length, y: step.y * length };
	const left = x * CELL + MIDDLE + Math.min(reach.x, 0) - (step.x === 0 ? width / 2 : 0);
	const top = y * CELL + MIDDLE + Math.min(reach.y, 0) - (step.y === 0 ? width / 2 : 0);
	const across = step.x === 0 ? width : length;
	const down = step.y === 0 ? width : length;
	return `M${left} ${top}h${across}v${down}h${-across}z`;
}

/** The name of the half of a passage that a cell draws toward its neighbor. */
function halfOf(cell: Point, neighbor: Point): string {
	return `${cell.x},${cell.y} ${neighbor.x},${neighbor.y}`;
}

/**
 * The shapes of `parts`, in the order to draw them. A color is one shape, so that nothing shows
 * where two of its halves meet. Between two colors, or toward the paint of `over`, which is drawn
 * after these shapes, a half goes on a little under the one that it meets; one that meets none
 * ends at the border of its cell.
 */
export function paintShapes(
	parts: readonly PaintPart[],
	over: readonly PaintPart[] = []
): PaintShape[] {
	const colors = [...new Set(parts.map(({ color }) => color))];
	/** The rank of the shape that draws each half. */
	const ranks = new Map<string, number>();
	const neighborOf = ({ x, y }: Point, side: Direction): Point => ({
		x: x + STEPS[side].x,
		y: y + STEPS[side].y
	});
	const rankHalves = (part: PaintPart, rank: number): void => {
		for (const side of part.passages) ranks.set(halfOf(part, neighborOf(part, side)), rank);
	};
	for (const part of parts) rankHalves(part, colors.indexOf(part.color));
	for (const part of over) rankHalves(part, colors.length);

	return colors.map((color, rank) => {
		const outlineOf = (part: PaintPart): string => {
			const halves = part.passages.map((side) => {
				const half = bandOf(part, side, MIDDLE, STROKE);
				const met = ranks.get(halfOf(neighborOf(part, side), part));
				const goesUnder = met !== undefined && met >= rank;
				return goesUnder ? half + bandOf(part, side, MIDDLE + UNDER_NEIGHBOR, UNDER_WIDTH) : half;
			});
			return (part.middle ? middleOf(part) : '') + halves.join('');
		};
		const outline = parts
			.filter((part) => part.color === color)
			.map(outlineOf)
			.join('');
		return { color, outline };
	});
}
