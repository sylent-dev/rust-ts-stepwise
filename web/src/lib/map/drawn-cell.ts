// What a cell drawn alone stacks, away from a map: an element of the legend, or of the section
// *The map* of the manual (see Map and Manual in specs.md). Its layers are those of a map, drawn
// by the same components (drawn-cell.svelte).

import type { Color, Direction } from '#lib/core/core.ts';
import type { WorldElement } from '#lib/elements.ts';

/** A stroke of paint, from the middle of its cell toward each of its passages. */
interface Stroke {
	readonly color: Color;
	readonly passages: readonly Direction[];
}

/** A layer of a cell. */
export type CellLayer =
	/** A drawing of the sheet of the world elements, as it is. */
	| { readonly kind: 'element'; readonly name: WorldElement }
	/** A paint laid, or one to do. */
	| (Stroke & { readonly kind: 'paint' })
	| (Stroke & { readonly kind: 'goal-paint' })
	/** A wall of one cell, smaller than its cell so that the floor shows around it. */
	| { readonly kind: 'wall' }
	/** An item on the floor, with its shadow. */
	| { readonly kind: 'item' }
	/** The robot, at rest, with the item of its bay when it carries one. */
	| { readonly kind: 'robot'; readonly facing: Direction; readonly carrying: boolean };

/** What a cell stacks, from the ground up. */
export type DrawnCell = readonly CellLayer[];

/** The passages of a stroke that crosses its cell from side to side, as along a path. */
export const ACROSS: readonly Direction[] = ['east', 'west'];

/** A cell of the floor, and what it holds over it. */
export function onFloor(...layers: CellLayer[]): DrawnCell {
	return [{ kind: 'element', name: 'floor' }, ...layers];
}

/** The robot at rest. */
export function robot(facing: Direction, carrying = false): CellLayer {
	return { kind: 'robot', facing, carrying };
}
