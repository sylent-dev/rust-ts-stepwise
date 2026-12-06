// The legend of the map (see Map in specs.md): each element that the map shows, in the order
// that the core gives, with its drawing, its name and one sentence. What each element draws in
// its cell, and the names of its messages.

import type { MapElement } from '#lib/core/core.ts';
import type { WorldElement } from '#lib/elements.ts';

/**
 * What a cell of the legend stacks, from the ground up: a drawing of the sheet of the world
 * elements, or a stroke of paint that the map draws itself, laid or to do.
 */
export type LegendLayer = WorldElement | 'paint' | 'goal-paint';

/**
 * What each element draws, as the mock-up draws it: on its floor, but the wall, with its rim and
 * its edge, as between two floors. The paint crosses its cell from side to side, as along a path.
 */
const LAYERS = {
	floor: ['floor'],
	wall: ['wall', 'wallRim', 'wallEdge'],
	paint: ['floor', 'paint'],
	'goal-paint': ['floor', 'goal-paint'],
	item: ['floor', 'item'],
	'goal-item': ['floor', 'goalItem'],
	robot: ['floor', 'robot'],
	'goal-stand': ['floor', 'goalStand'],
	'goal-missed': ['floor', 'goalMissed']
} as const satisfies Record<MapElement, readonly LegendLayer[]>;

/** What the cell of an element stacks, from the ground up. */
export function layersOf(element: MapElement): readonly LegendLayer[] {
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
