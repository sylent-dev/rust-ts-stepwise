// The elements of the legend: what each draws, and the names of its messages.

import { describe, expect, it } from 'vitest';
import { Level } from '#lib/core/core.ts';
import { loadTestCore } from '#lib/core/test-support.ts';
import type { CellLayer } from '#lib/map/drawn-cell.ts';
import { elementMessage, layersOf, MAP_ELEMENTS } from './legend.ts';

loadTestCore();

/** A map that shows every element: a wall, paint laid and to do, an item and its slot, a robot. */
const EVERY_ELEMENT = `version = 1
level_code = "GREEN-OWL"
starting_code = '''
# Look around
'''

[[maps]]
terrain = '''
#...
....
'''
robot = { at = [3, 1], facing = "west" }
items = [[2, 0]]
paints = [{ color = "blue", path = [[1, 0]] }]

[maps.goals]
paints = [{ color = "red", path = [[1, 1], [2, 1]] }]
items_at = [[3, 0]]
robot_at = [0, 1]
`;

describe('the elements of the legend', () => {
	it('are every element of the map, in the order that the core gives them', () => {
		using level = new Level(EVERY_ELEMENT);
		expect(level.maps()[0]?.elements).toStrictEqual(MAP_ELEMENTS);
	});

	/** What a layer draws: a drawing by its name, anything else by its kind. */
	function drawnBy(layer: CellLayer | undefined): string | undefined {
		return layer?.kind === 'element' ? layer.name : layer?.kind;
	}

	it('each draw on a floor, but the wall', () => {
		const grounds = MAP_ELEMENTS.map((element) => drawnBy(layersOf(element)[0]));
		expect(grounds).toEqual(['floor', 'wall', ...Array<string>(7).fill('floor')]);
	});

	it('each draw what they name, over their ground', () => {
		expect(MAP_ELEMENTS.map((element) => drawnBy(layersOf(element).at(-1)))).toEqual([
			'floor',
			'wallEdge',
			'paint',
			'goal-paint',
			'item',
			'goalItem',
			'robot',
			'goalStand',
			'goalMissed'
		]);
	});

	it('name the messages of their name and of their sentence', () => {
		expect(elementMessage('goal-item', 'name')).toBe('legend-element-goal-item-name');
		expect(elementMessage('floor', 'text')).toBe('legend-element-floor-text');
	});
});
