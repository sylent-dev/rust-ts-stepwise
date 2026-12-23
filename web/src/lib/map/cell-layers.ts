// What a cell drawn alone stacks, away from a map: an element of the legend, or of the section
// *The map* of the manual (see Map and Manual in specs.md). The component that draws it is
// drawn-cell.svelte.

import type { Color, Direction } from '#lib/core/core.ts';
import type { WorldElement } from '#lib/elements.ts';

/** A stroke of paint, from the middle of its cell toward each of its passages. */
interface Stroke {
	readonly color: Color;
	readonly passages: readonly Direction[];
}

/**
 * The drawings that a cell shows as they are. The item and the robot aren't among them: each has a
 * layer of its own below, which adds its shadow.
 */
type PlainElement = Extract<WorldElement, 'floor' | 'goalItem' | 'goalStand' | 'goalMissed'>;

/** A layer of a cell. */
export type CellLayer =
	/** A drawing of the sheet of the world elements, as it is. */
	| { readonly kind: 'element'; readonly name: PlainElement }
	/** A paint laid, or one to do. */
	| (Stroke & { readonly kind: 'paint' })
	| (Stroke & { readonly kind: 'goal-paint' })
	/** A wall alone, smaller than its cell so that the floor shows around it. */
	| { readonly kind: 'wall' }
	/** An item on the floor, with its shadow. */
	| { readonly kind: 'item' }
	/** The robot, at rest, with the item of its bay when it carries one. */
	| { readonly kind: 'robot'; readonly facing: Direction; readonly carrying: boolean };

/** What a cell stacks, from the ground up. */
export type CellLayers = readonly CellLayer[];

/** The passages of a stroke that crosses its cell from side to side, as along a path. */
export const ACROSS: readonly Direction[] = ['east', 'west'];

/** A cell of the floor, and what it holds over it. */
export function onFloor(...layers: CellLayer[]): CellLayers {
	return [{ kind: 'element', name: 'floor' }, ...layers];
}

/** The layer of the robot at rest. */
export function restingRobot(facing: Direction, carrying = false): CellLayer {
	return { kind: 'robot', facing, carrying };
}
