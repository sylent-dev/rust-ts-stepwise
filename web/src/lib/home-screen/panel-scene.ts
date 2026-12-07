// The scene of the panel of the home screen (see Home screen in specs.md): the whole map of the
// level chosen, with its goal marks, at its start or as a code left it once played to its end,
// still, its cells as large as the scene allows up to 40 pixels.

import { check, Level, type Goals, type World } from '#lib/core/core.ts';
import { cellSide } from '#lib/map/fit.ts';

/** A map as the scene draws it: its world, and the goals marked on it. */
export interface SceneMap {
	readonly world: World;
	readonly goals: Goals;
}

/**
 * The largest side of a cell in the scene, in pixels: smaller than the 64 of the level screen, so
 * that the robot of a small room doesn't stand three times as large as the one of a long hall
 * (decided on 2026-12-07, on the mock-up).
 */
export const LARGEST_SCENE_CELL = 40;

/**
 * The most steps that the scene plays a code for. A code that passed a map ended there: the
 * solutions of the levels run 273 steps at most, in a tenth of a millisecond. One that runs longer
 * no longer ends, on a map that a later version changed, and its scene shows the start.
 */
export const MOST_STEPS = 100_000;

/** The side of a cell of the scene, in whole pixels, for the whole map to fit in `room`. */
export function sceneSide(
	room: { width: number; height: number },
	map: Pick<World, 'width' | 'height'>
): number {
	return Math.min(cellSide(room, map), LARGEST_SCENE_CELL);
}

/**
 * The world that `code` leaves on the map of index `index`, from 0, once played to its end, on an
 * error included, as the level screen would show it; nothing for a code that the checks refuse or
 * that runs past `MOST_STEPS`.
 */
export function finalWorld(level: Level, index: number, code: string): World | undefined {
	if (check(code).length > 0) return undefined;
	using run = level.start(index, code);
	while (run.line !== undefined) {
		if (run.steps >= MOST_STEPS) return undefined;
		run.step();
	}
	return run.world();
}

/**
 * The map numbered `map`, from 1, of the level of the file `text`, as the scene draws it: as
 * `drawnBy` leaves it once played to its end, else at its start. Nothing for a map that the level
 * doesn't have.
 */
export function sceneMap(
	text: string,
	map: number,
	drawnBy: string | undefined
): SceneMap | undefined {
	using level = new Level(text);
	const shown = level.maps()[map - 1];
	if (shown === undefined) return undefined;
	const drawn = drawnBy === undefined ? undefined : finalWorld(level, map - 1, drawnBy);
	return { world: drawn ?? shown.world, goals: shown.goals };
}
