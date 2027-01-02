// The garage where the robot parks (see Numbers of the class in specs.md), in the units of the
// drawing of the robot, which is 42 wide: a wall with a door and its shutter, on a slab of the map.
// The robot comes in from behind the wall, along a way of its own, and parks in the middle.

import type { Outline } from './solids.ts';

/** The wall: its front, how far it goes on each side of the door, its top, and how thick it is. */
export const WALL = { front: -38, half: 62, top: 56, deep: 4 } as const;

/** Its door: half of its width, and its top. */
export const DOOR = { half: 29, top: 35 } as const;

/**
 * Its shutter: how far apart its slats are, how high each is, the light coming in between two of
 * them, and how high above the ground it stops behind the robot.
 */
export const SHUTTER = { pitch: 3.4, slat: 2, rest: 18 } as const;

/** The slab of the map in front of the wall, and the way in behind it: how thick both are. */
export const SLAB: Outline = { size: [136, 116], middle: [0, 4], radius: 7 };
export const WAY: Outline = { size: [58, 74], middle: [0, -88], radius: 4 };
export const SLAB_DEEP = 6;

/** The size of a cell of the map that the slab is made of. */
export const CELL = 16;

/** How high each slat of the shutter starts, when it stops at `low`. */
export function slatsFrom(low: number): number[] {
	const count = Math.max(0, Math.ceil((DOOR.top - low) / SHUTTER.pitch));
	return Array.from({ length: count }, (_, index) => low + index * SHUTTER.pitch);
}
