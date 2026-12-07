import { describe, expect, it } from 'vitest';
import { Level } from '#lib/core/core.ts';
import { corridor, levelOf, loadTestCore } from '#lib/core/test-support.ts';
import { finalWorld, LARGEST_SCENE_CELL, MOST_STEPS, sceneMap, sceneSide } from './panel-scene.ts';

loadTestCore();

/** A corridor of four cells, its end to reach, the robot on its first cell. */
const HALL = corridor('....', '\n[maps.goals]\nrobot_at = [3, 0]\n');

/** A corridor of two cells, its end to reach. */
const SHORT = corridor('..', '\n[maps.goals]\nrobot_at = [1, 0]\n');

describe('the side of a cell of the scene', () => {
	it('fits the whole map in the room, in whole pixels', () => {
		expect(sceneSide({ width: 312, height: 224 }, { width: 16, height: 3 })).toBe(19);
		expect(sceneSide({ width: 312, height: 224 }, { width: 10, height: 11 })).toBe(20);
	});

	it('stops at 40 pixels, smaller than on the level screen', () => {
		expect(LARGEST_SCENE_CELL).toBe(40);
		expect(sceneSide({ width: 312, height: 224 }, { width: 5, height: 3 })).toBe(40);
	});
});

describe('the world a code leaves', () => {
	it('is the world once the code has ended', () => {
		using level = new Level(levelOf(HALL));
		expect(finalWorld(level, 0, 'forward()\nforward()\n')?.robot.position).toStrictEqual({
			x: 2,
			y: 0
		});
	});

	it('is the world where the code stopped on an error', () => {
		using level = new Level(levelOf(HALL));
		expect(finalWorld(level, 0, 'repeat 5:\n    forward()\n')?.robot.position).toStrictEqual({
			x: 3,
			y: 0
		});
	});

	it('is none for a code that the checks refuse', () => {
		using level = new Level(levelOf(HALL));
		expect(finalWorld(level, 0, 'forward(\n')).toBeUndefined();
	});

	it('is none for a code that runs past the most steps', () => {
		using level = new Level(levelOf(HALL));
		expect(MOST_STEPS).toBe(100_000);
		expect(finalWorld(level, 0, 'while true:\n    turn_left()\n')).toBeUndefined();
	});
});

describe('the map of the scene', () => {
	it('is the map at its start, with its goals, without a code', () => {
		const shown = sceneMap(levelOf(HALL, SHORT), 2, undefined);
		expect(shown?.world.width).toBe(2);
		expect(shown?.world.robot.position).toStrictEqual({ x: 0, y: 0 });
		expect(shown?.goals.robotAt).toStrictEqual({ x: 1, y: 0 });
	});

	it('is the map as a code left it, with the goals of its start', () => {
		const shown = sceneMap(levelOf(HALL, SHORT), 1, 'repeat 3:\n    forward()\n');
		expect(shown?.world.robot.position).toStrictEqual({ x: 3, y: 0 });
		expect(shown?.goals.robotAt).toStrictEqual({ x: 3, y: 0 });
	});

	it('is the map at its start for a code that leaves no world', () => {
		const shown = sceneMap(levelOf(HALL), 1, 'forward(\n');
		expect(shown?.world.robot.position).toStrictEqual({ x: 0, y: 0 });
	});

	it('is none for a map that the level doesn’t have', () => {
		expect(sceneMap(levelOf(HALL), 2, undefined)).toBeUndefined();
	});
});
