// The shadow of what stands on the floor, the robot and the items: a flat one, of their own shape,
// toward the bottom left as the one of the walls, the sun being at the top right (see Look of the
// world and Animations in specs.md). In the units of the drawings (geometry.ts).

/** How far the shadow lies from what stands on the floor, toward the left and toward the bottom. */
const REACH = 2.5;

/** How much farther it goes when the robot hops, at the highest. */
const HOP_REACH = 7;

/** How strong the ink of the shadow is on the floor. */
const OPACITY = 0.22;

/** The shadow of what stands on the floor, or above it. */
export interface Shadow {
	/** How far it lies toward the left, and as much toward the bottom. */
	reach: number;
	opacity: number;
}

/**
 * The shadow of what is at `lift` of the hop of the robot, from 0, on the floor, to 1, at its
 * highest: it moves away as the robot rises, and grows lighter.
 */
export function shadowOf(lift = 0): Shadow {
	return { reach: REACH + HOP_REACH * lift, opacity: OPACITY * (1 - 0.3 * lift) };
}
