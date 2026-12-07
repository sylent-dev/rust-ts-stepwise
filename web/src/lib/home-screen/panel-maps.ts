// The maps of the level chosen, as the panel of the home screen shows them (see Home screen in
// specs.md): the map that it shows, first or as a tile chose it, and the code whose final drawing
// its scene shows. A level done shows its first map, the drawing that the learner's own code left
// there; the level to play its first map not passed, at its start, as **Play** opens it, a map
// already passed included (the owner, 2026-12-07), its robot waiting; a level locked its first map,
// at its start.
// Without a page, so that each case is tested; the scene plays the code (panel-scene.ts), the
// screen keeps the map that a tile chose (home-screen.svelte).

import { mapToTry, type LevelProgress } from '#lib/progress/progress.ts';
import type { StoneState } from './path-levels.ts';

/**
 * The map that the panel shows as a level of `count` maps is chosen, by its number from 1: the
 * first map not in `passed`, the maps whose tiles are teal, on the level to play, else the first.
 */
export function firstShown(state: StoneState, passed: ReadonlySet<number>, count: number): number {
	return state === 'open' ? (mapToTry(passed, count) ?? 1) : 1;
}

/**
 * The code whose final drawing the scene shows on the map numbered `map`: the one that passed it,
 * on a level done; none on a level not done, nor on a map of a level done that no code has
 * passed (a map that a later version added), whose scene shows its start.
 */
export function drawnBy(state: StoneState, level: LevelProgress, map: number): string | undefined {
	return state === 'done' ? level.passed.get(map) : undefined;
}

/**
 * A map that a tile has shown, by its number from 1, with the number of the level it belongs to:
 * it holds for that level alone, so that a level chosen otherwise, by the progress that another
 * tab saves, opens on its own first map.
 */
export interface PickedMap {
	readonly level: number;
	readonly map: number;
}

/** The maps of a level, as the panel shows them, before the core draws the scene. */
export interface MapsChoice {
	/** The map whose tile is shown, by its number from 1; none on a level locked. */
	readonly shown: number | undefined;
	/** The map that the scene draws, by its number from 1. */
	readonly drawn: number;
	/** The code whose final drawing the scene shows; none for the start of the map. */
	readonly drawnBy: string | undefined;
	/**
	 * Whether the robot of the scene waits, looking around: on the level to play alone, whose scene
	 * shows what **Play** opens; the drawing of a level done and the map of a level locked are still.
	 */
	readonly waiting: boolean;
}

/** What the panel reads of a level to choose the maps it shows. */
export interface LevelMaps {
	/** The number of the level, from 1. */
	readonly level: number;
	/** The state of its stone. */
	readonly state: StoneState;
	/** Its progress. */
	readonly kept: LevelProgress;
	/** The maps whose tiles are teal, by their numbers. */
	readonly passed: ReadonlySet<number>;
	/** The number of its maps. */
	readonly count: number;
	/** The map that a tile has shown, on this level or another; none since a stone was chosen. */
	readonly picked: PickedMap | undefined;
}

/**
 * The maps of a level as the panel shows them: the one that `picked` holds for it, else the first
 * one to show; on a level locked, its first map, without a tile shown.
 */
export function mapsChoice({ level, state, kept, passed, count, picked }: LevelMaps): MapsChoice {
	const chosen = state !== 'locked' && picked?.level === level ? picked.map : undefined;
	const drawn = chosen ?? firstShown(state, passed, count);
	return {
		shown: state === 'locked' ? undefined : drawn,
		drawn,
		drawnBy: drawnBy(state, kept, drawn),
		waiting: state === 'open'
	};
}
