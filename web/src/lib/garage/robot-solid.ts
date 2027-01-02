// The robot in volume, read once from its drawing (robot-solid.json, beside the other drawings of
// the world): its numbers as the film uses them. A file says "a list of numbers", where a solid
// needs exactly two or three: its test reads that each list has its own.

import { robotSolid } from '#lib/elements.ts';
import type { Pair, Point, Solid } from './solids.ts';

/** A solid as a file writes it. */
interface WrittenSolid {
	readonly axis: string;
	readonly from: number;
	readonly to: number;
	readonly outline: {
		readonly size: readonly number[];
		readonly middle: readonly number[];
		readonly radius: number;
	};
	readonly color: string;
}

function pairOf([a = 0, b = 0]: readonly number[]): Pair {
	return [a, b];
}

function pointOf([x = 0, y = 0, z = 0]: readonly number[]): Point {
	return [x, y, z];
}

function solidOf({ axis, from, to, outline, color }: WrittenSolid): Solid {
	if (axis !== 'x' && axis !== 'y' && axis !== 'z') {
		throw new Error(`garage: a solid has no axis ${axis}`);
	}
	const { size, middle, radius } = outline;
	return {
		axis,
		from,
		to,
		outline: { size: pairOf(size), middle: pairOf(middle), radius },
		color
	};
}

const { parts, wheelPlaces, hinge, engine, eyes } = robotSolid;

/** The parts of the robot, which the sun meets too. */
export const ROBOT = {
	trackLeft: solidOf(parts.trackLeft),
	trackRight: solidOf(parts.trackRight),
	body: solidOf(parts.body),
	bumper: solidOf(parts.bumper),
	visor: solidOf(parts.visor),
	hood: solidOf(parts.hood),
	wheel: solidOf(parts.wheel),
	hub: solidOf(parts.hub)
} as const;

/** Where its wheels are, from the one that is drawn. */
export const WHEEL_PLACES = wheelPlaces.map(pointOf);

/** The line that the hood turns around: its height, then its depth. */
export const HINGE = pairOf(hinge);

/** What is under the hood: the hole and its paints, the block of the engine and its cylinders. */
export const ENGINE = {
	bay: engine.bay,
	block: solidOf(engine.block),
	cylinder: solidOf(engine.cylinder),
	cylinderPlaces: engine.cylinderPlaces.map(pointOf)
} as const;

/** Its eyes: the right one, the left one being as far on the other side, and how each look is drawn. */
export const EYES = {
	middle: pairOf(eyes.middle),
	at: eyes.at,
	size: pairOf(eyes.size),
	iris: eyes.iris,
	pupil: eyes.pupil,
	glint: {
		color: eyes.glint.color,
		place: pairOf(eyes.glint.place),
		size: pairOf(eyes.glint.size)
	},
	open: { stretch: eyes.open.stretch, pupil: pairOf(eyes.open.pupil) },
	wide: { stretch: eyes.wide.stretch, pupil: pairOf(eyes.wide.pupil) },
	happy: {
		size: pairOf(eyes.happy.size),
		up: eyes.happy.up,
		arc: pairOf(eyes.happy.arc),
		line: eyes.happy.line
	}
} as const;
