// What the panel of the level chosen shows (level-panel.svelte): under its title, the goal of a
// level open, with **Play**, or the level to finish first on a level locked, with **Locked**, one
// value, so that a goal never stands over **Locked**, nor **Play** under the level to finish; the
// level of a code typed in the field of a level locked; and its maps, the one shown in the scene
// and a tile for each.

import type { SceneMap } from './panel-scene.ts';

export type PanelContent =
	| { readonly kind: 'open'; readonly goal: string }
	| { readonly kind: 'locked'; readonly toPlay: string };

/** The level of a code typed in the field of a level locked, as its note names it. */
export interface CodeMatch {
	/** Its number, from 1. */
	readonly number: number;
	/** The level, as a sentence names it: `19. Two squares`. */
	readonly level: string;
	/** Whether it is open already: the code opens nothing more. */
	readonly open: boolean;
}

/** The maps of the level chosen, as the scene and the tiles show them. */
export interface PanelMaps {
	/** The number of maps of the level. */
	readonly count: number;
	/** The map shown, by its number from 1; none on a level locked, whose tiles show none. */
	readonly shown: number | undefined;
	/** The maps whose tiles are teal, by their numbers. */
	readonly passed: ReadonlySet<number>;
	/** The map that the scene draws; nothing for a map that the level doesn't have. */
	readonly scene: SceneMap | undefined;
	/** Whether the robot of the scene waits, looking around: on the level to play. */
	readonly waiting: boolean;
}

/**
 * Whether the tiles of the maps are tabs, whose panel is the scene: on a level open of more than
 * one map, where a click on one shows its map.
 */
export function tilesAreTabs(
	maps: Pick<PanelMaps, 'count' | 'shown'>
): maps is Pick<PanelMaps, 'count'> & { readonly shown: number } {
	return maps.shown !== undefined && maps.count > 1;
}

/** The id of the tile of the map numbered `map`, from the id of the scene. */
export function tileId(scene: string, map: number): string {
	return `${scene}-tab-${String(map)}`;
}
