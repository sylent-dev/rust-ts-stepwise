// The legend of the map (see Map in specs.md): each element that the map shows, in the order
// that the core gives, with its drawing, its name and one sentence. What each element draws in
// its cell, and the names of its messages.

import type { MapElement } from '#lib/core/core.ts';
import { ACROSS, onFloor, restingRobot, type CellLayers } from '#lib/map/cell-layers.ts';

/**
 * What each element draws, as the mock-up draws it: on its floor. The paint is red, whatever the
 * colors of the map, and the robot faces east, its eyes on the side where it goes.
 */
const LAYERS = {
	floor: onFloor(),
	wall: onFloor({ kind: 'wall' }),
	paint: onFloor({ kind: 'paint', color: 'red', passages: ACROSS }),
	'goal-paint': onFloor({ kind: 'goal-paint', color: 'red', passages: ACROSS }),
	item: onFloor({ kind: 'item' }),
	'goal-item': onFloor({ kind: 'element', name: 'goalItem' }),
	robot: onFloor(restingRobot('east')),
	'goal-stand': onFloor({ kind: 'element', name: 'goalStand' }),
	'goal-missed': onFloor({ kind: 'element', name: 'goalMissed' })
} as const satisfies Record<MapElement, CellLayers>;

/** What the cell of an element stacks, from the ground up. */
export function layersOf(element: MapElement): CellLayers {
	return LAYERS[element];
}

/** Whether a text names an element of the map. */
function isMapElement(text: string): text is MapElement {
	return Object.hasOwn(LAYERS, text);
}

/** Every element of the map, in the order of the legend. */
export const MAP_ELEMENTS: readonly MapElement[] = Object.keys(LAYERS).filter(isMapElement);

/** What the legend says of an element: its name, then its sentence. */
export const ELEMENT_PARTS = ['name', 'text'] as const;

/** A part of what the legend says of an element. */
export type ElementPart = (typeof ELEMENT_PARTS)[number];

/** The name of the message of a part of an element: `legend-element-goal-item-name`. */
export function elementMessage(element: MapElement, part: ElementPart): string {
	return `legend-element-${element}-${part}`;
}
