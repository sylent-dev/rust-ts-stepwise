// The shadow of the robot and of the items: a flat one, of their own shape, toward the bottom left
// as the one of the walls, the sun being at the top right (see Look of the world and Animations in
// specs.md). The walls draw theirs (walls.ts). In the units of the drawings (geometry.ts).

import { IN_BAY } from './carry-motion.ts';

/** How far the shadow of what stands on the floor lies from it. */
const FLOOR_REACH = 2.5;

/** How much farther the shadow of the robot goes at the top of its hop. */
const HOP_REACH = 7;

/** How much the ink of a shadow shows on the floor, from 0 to 1. */
const OPACITY = 0.22;

/** The share of its opacity that the shadow of the robot loses at the top of its hop. */
const HOP_FADE = 0.3;

/** Where a shadow lies from what casts it, and how strong it is. */
export interface Shadow {
	/** How far it lies to the left, and as much to the bottom. */
	reach: number;
	opacity: number;
}

/**
 * The shadow of what stands on the floor, or of the robot at `lift` of its hop, from 0, on the
 * floor, to 1, at the top: it moves away as the robot rises, and grows lighter.
 */
export function standingShadow(lift = 0): Shadow {
	return { reach: FLOOR_REACH + HOP_REACH * lift, opacity: OPACITY * (1 - HOP_FADE * lift) };
}

/**
 * The shadow of the item that the pincer holds, by its size, a share of the one it has on the
 * floor. At that size, it is the shadow of an item on the floor, so that nothing jumps as the
 * pincer takes it or sets it down; it comes closer as the item shrinks toward the bay, where the
 * item lies on the robot and casts none.
 */
export function heldShadow(size: number): Shadow {
	return { reach: (FLOOR_REACH * (size - IN_BAY)) / (1 - IN_BAY), opacity: OPACITY };
}
