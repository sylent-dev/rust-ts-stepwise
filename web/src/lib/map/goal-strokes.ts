// The strokes to paint, which the map draws in transparency (see Look of the world and Animations
// in specs.md). The component that draws them is goal-strokes.svelte.

import type { PaintGoal, World } from '#lib/core/core.ts';
import { paintAt } from './geometry.ts';
import type { PaintPart } from './paint-motion.ts';

/** The stroke of a cell to paint. */
export interface GoalStroke extends PaintPart {
	/** Whether the step under way paints the cell with the right color: the stroke fades then. */
	met: boolean;
}

/**
 * The strokes to paint that `world` shows, `after` being the world that the step under way leads
 * to, if any. A cell painted with the right color hides its stroke: its paint shows that it is
 * done.
 */
export function goalStrokes(
	toPaint: readonly PaintGoal[],
	world: World,
	after?: World
): GoalStroke[] {
	return toPaint
		.filter(({ at, color }) => paintAt(world, at) !== color)
		.map(({ at, color, passages }) => ({
			...at,
			color,
			middle: true,
			passages,
			met: after !== undefined && paintAt(after, at) === color
		}));
}
