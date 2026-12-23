// The drawings of the section *The map* (see Manual in specs.md; mock-up:
// docs/mockups/interface/block-manual-map.js): each element of the map on a few cells side by side,
// where a few say more than one. The Markdown names one under the heading of its entry, in a block
// `drawing` (read-section.ts); what each cell stacks, from the ground up, is written here, the
// drawings of the sheet of the world elements used as they are (`#lib/elements.ts`).

import type { Color, MapElement } from '#lib/core/core.ts';
import { ACROSS, onFloor, robot, type CellLayer, type DrawnCell } from '#lib/map/drawn-cell.ts';

/**
 * A drawing: its cells, row after row, `columns` to a row, a little apart; or touching, as on the
 * map, when a stroke crosses their border (`joined`).
 */
export interface Drawing {
	readonly columns: number;
	readonly cells: readonly DrawnCell[];
	readonly joined?: true;
}

/**
 * The name of a drawing, as a block `drawing` writes it: an element of the map, by the name that a
 * level file and its legend give it (`goal-item`), or the painted passages, which the legend
 * doesn't list.
 */
export type DrawingName = MapElement | 'painted-passages';

/** A paint laid across its cell. */
function paint(color: Color): CellLayer {
	return { kind: 'paint', color, passages: ACROSS };
}

/** A drawing of a row of cells. */
function row(...cells: DrawnCell[]): Drawing {
	return { columns: cells.length, cells };
}

/**
 * Each drawing, as the mock-up draws it: one cell, as the legend does, but the paint in its three
 * colors, the item and the robot that carries it, the robot facing each way, clockwise from the
 * north, two to a row, and the flag of a goal not met planted on a mark of a goal. The painted
 * passages are two cells whose stroke changes color at their border, each drawing its half.
 */
const DRAWINGS = {
	floor: row(onFloor()),
	wall: row([
		{ kind: 'element', name: 'wall' },
		{ kind: 'element', name: 'wallRim' },
		{ kind: 'element', name: 'wallEdge' }
	]),
	paint: row(onFloor(paint('red')), onFloor(paint('yellow')), onFloor(paint('blue'))),
	'painted-passages': {
		...row(
			onFloor({ kind: 'paint', color: 'red', passages: ['east'] }),
			onFloor({ kind: 'paint', color: 'blue', passages: ['west'] })
		),
		joined: true
	},
	'goal-paint': row(onFloor({ kind: 'goal-paint', color: 'red', passages: ACROSS })),
	item: row(onFloor({ kind: 'element', name: 'item' }), onFloor(robot('east', true))),
	'goal-item': row(onFloor({ kind: 'element', name: 'goalItem' })),
	robot: {
		columns: 2,
		cells: [
			onFloor(robot('north')),
			onFloor(robot('east')),
			onFloor(robot('west')),
			onFloor(robot('south'))
		]
	},
	'goal-stand': row(onFloor({ kind: 'element', name: 'goalStand' })),
	'goal-missed': row(
		onFloor(
			{ kind: 'goal-paint', color: 'red', passages: ACROSS },
			{ kind: 'element', name: 'goalMissed' }
		)
	)
} as const satisfies Record<DrawingName, Drawing>;

/** Whether a text names a drawing, as a block `drawing` may hold anything. */
export function isDrawingName(text: string): text is DrawingName {
	return Object.hasOwn(DRAWINGS, text);
}

/** The drawing named `name`. */
export function drawingOf(name: DrawingName): Drawing {
	return DRAWINGS[name];
}
