// The marks of the cells to paint, which the map draws as the strokes to do (see Look of the world
// and Animations in specs.md).

import type { Color, Direction, Goals, Point, World } from '#lib/core/core.ts';
import { paintAt } from './geometry.ts';
import type { Motion } from './motion.ts';
import { fadeOut } from './paint-motion.ts';

/** The cells to paint of a map, as the core gives them. */
type CellsToPaint = Goals['paints'];

/** The mark of a cell to paint: its stroke, from the middle of the cell toward its passages. */
export interface GoalMark extends Point {
	color: Color;
	passages: readonly Direction[];
	/** How much of the mark is left, from 1 down to 0 as it fades once the cell is painted. */
	remaining: number;
}

/**
 * The marks that `world` shows, at `progress` of the step under way, if any. A cell painted with
 * the right color hides its mark: its paint shows that it is done. The mark of a cell that the step
 * paints so fades at the end of the step.
 */
export function goalMarks(
	toPaint: CellsToPaint,
	world: World,
	motion?: Motion,
	progress = 0
): GoalMark[] {
	return toPaint
		.filter(({ at, color }) => paintAt(world, at) !== color)
		.map(({ at, color, passages }) => {
			const met = motion !== undefined && paintAt(motion.after, at) === color;
			return { ...at, color, passages, remaining: met ? fadeOut(progress) : 1 };
		});
}
