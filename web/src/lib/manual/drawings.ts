// The drawings of the section *The map* (see Manual in specs.md; mock-up:
// docs/mockups/interface/block-manual-map.js): each element of the map on a few cells side by side,
// where a few say more than one. The Markdown names one under the heading of its entry, in a block
// `drawing` (read-section.ts); what each cell stacks, from the ground up, is written here, the
// drawings of the sheet of the world elements used as they are (`#lib/elements.ts`).

import type { Color, Direction, MapElement } from '#lib/core/core.ts';
import type { WorldElement } from '#lib/elements.ts';

/** A stroke of paint, from the middle of its cell toward each of its passages. */
interface Stroke {
	readonly color: Color;
	readonly passages: readonly Direction[];
}

/** What a cell of a drawing stacks, from the ground up. */
export type DrawnLayer =
	/** A drawing of the sheet of the world elements. */
	| { readonly kind: 'element'; readonly name: WorldElement }
	/** A paint laid, or one to do. */
	| (Stroke & { readonly kind: 'paint' })
	| (Stroke & { readonly kind: 'goal-paint' })
	/** The robot, at rest, with the item of its bay when it carries one. */
	| { readonly kind: 'robot'; readonly facing: Direction; readonly carrying: boolean };

/** The robot of a drawing. */
export type RobotLayer = Extract<DrawnLayer, { kind: 'robot' }>;

/**
 * A drawing: its cells, row after row, `columns` to a row, a little apart; or touching, as on the
 * map, when a stroke crosses their border (`joined`).
 */
export interface Drawing {
	readonly columns: number;
	readonly cells: readonly (readonly DrawnLayer[])[];
	readonly joined?: true;
}

/**
 * The name of a drawing, as a block `drawing` writes it: an element of the map, by the name that a
 * level file and its legend give it (`goal-item`), or the painted passages, which the legend
 * doesn't list.
 */
export type DrawingName = MapElement | 'painted-passages';

const FLOOR: DrawnLayer = { kind: 'element', name: 'floor' };

/** A cell of the floor, and what it holds over it. */
function onFloor(...layers: DrawnLayer[]): readonly DrawnLayer[] {
	return [FLOOR, ...layers];
}

/** A stroke across its cell, from side to side, as along a path. */
const ACROSS: readonly Direction[] = ['east', 'west'];

/** A paint laid across its cell. */
function paint(color: Color): DrawnLayer {
	return { kind: 'paint', color, passages: ACROSS };
}

/** The robot at rest. */
function robot(facing: Direction, carrying = false): DrawnLayer {
	return { kind: 'robot', facing, carrying };
}

/** A drawing of a row of cells. */
function row(...cells: (readonly DrawnLayer[])[]): Drawing {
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
