// The maps of the level chosen, as the panel of the home screen shows them (see Home screen in
// specs.md): the map that it shows first, and the code whose final drawing its scene shows. A level
// done shows its first map, the drawing that the learner's own code left there; the level to play
// its first map not passed, at its start, as **Play** opens it, a map already passed included (the
// owner, 2026-12-07); a level locked its first map, at its start. Without a page, so that each case
// is tested; the scene plays the code (panel-scene.ts).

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
