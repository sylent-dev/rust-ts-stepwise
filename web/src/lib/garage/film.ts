// The film of the robot that parks (see Numbers of the class in specs.md), tuned by the owner on the
// mock-up (2027-01-01): filmed from in front of the door, the shutter goes up, the robot comes in
// from behind, parks, and the shutter comes down halfway behind it; the camera comes near the
// robot, whose hood opens. Once parked, it stays still, as in any inspection: only its eyes live,
// wide open at each answer. At the end, its hood closes and it looks at the class, face to face. A
// moment is computed from its times alone, so that the film can stop, or start at its end.

import { cubicInOut, cubicOut } from 'svelte/easing';
import type { Shot } from './camera.ts';
import { SHUTTER } from './building.ts';
import type { Eyes } from './draw-robot.ts';
import type { Moment, RobotPose } from './scene.ts';
import type { Point } from './solids.ts';
import { alongKeys, blend, type Key, partOf, pop, type Span } from './timeline.ts';

/** When each thing happens, in seconds. */
export const FILM = {
	/** The shutter goes up, then comes down halfway behind the robot. */
	opens: [0.5, 1.5] satisfies Span,
	shuts: [3.7, 4.7] satisfies Span,
	/** The robot comes in, then brakes. */
	drives: [1.1, 3.2] satisfies Span,
	/** Its hood opens, as the card of the first point comes up. */
	card: 5.1,
	hood: [5.1, 5.75] satisfies Span,
	/** Everything is at rest, but its eyes. */
	ends: 6.6
} as const;

/** How high the shutter goes up. */
const SHUTTER_UP = 31;

/** How far behind its place the robot starts. */
const ROBOT_START = -98;

/**
 * It comes in at an even speed until this part of its time, for this part of its way, then brakes:
 * `cubicOut` starts at three times an even speed, so that this way is the one where its speed
 * doesn't jump.
 */
const EVEN_TIME = 0.55;
const EVEN_WAY = (3 * EVEN_TIME) / (1 + 2 * EVEN_TIME);

/** Its tracks stop bouncing once this part of its time is gone. */
const ROLLS = 0.92;

/** How high it bounces, and how often, along its way. */
const BOUNCE = { high: 0.3, often: 0.8 } as const;

/**
 * Its nose goes down as it brakes, by this many degrees, until a little before it stops, then it
 * swings back on its tracks, less and less: how fast it swings, and how soon it is still.
 */
const LEAN = { degrees: 4.5, before: 0.15, swings: 13, calms: 5, lasts: 1.2 } as const;

/** How far its hood opens, in degrees. */
const HOOD_OPEN = 105;

/** How its hood closes as it starts to talk, its eyes go to the class, and the camera to them. */
const TALKS = {
	hood: [0.1, 0.7] satisfies Span,
	eyes: [0.2, 0.8] satisfies Span,
	camera: [0.1, 1.5] satisfies Span
} as const;

/** When it blinks, in the first seconds of the film, then again after each of these rounds. */
const BLINKS = [3.75, 4.9, 8.2, 11.5, 11.8, 15.4];
const BLINK_ROUND = 16;

/** How long an eye takes to close, then to open again. */
const BLINK_TIME = 0.09;

/** When its eyes are wide open as its hood opens, and how long they stay so at each answer. */
const WIDE: Span = [5.2, 6];
const WIDE_TIME = 1.1;

/** How long it smiles after its last word. */
const SMILE_TIME = 2.4;

/** Where it looks: at the door that shuts, at its hood, then at the card. */
const GAZES: readonly (readonly [time: number, right: number, up: number])[] = [
	[0, 0, 0],
	[3.3, 0, 0],
	[3.9, 0.9, 0.5],
	[5, 0.9, 0.5],
	[5.3, 0, 1.3],
	[5.8, 0, 1.3],
	[6.2, 0.7, 0]
];

/** Where it looks as it talks: at the class, a little toward its bubble. */
const GAZE_AT_CLASS = [0.35, 0] as const;

/**
 * How far to the left the scene goes to leave its place to the card, in units of the picture, 400
 * wide: half of what the card takes, 33 hundredths of the width (`--card-width` in
 * class-numbers/class-card.svelte) and its margin of 3 (`.beside` in inspection.svelte).
 */
const BESIDE_CARD = -72;

/** Low, in front of the door: the light comes in, and the robot comes toward the viewer. */
const FROM_THE_DOOR: Shot = { turn: -7, tilt: 9, zoom: 1.3, at: [0, 17, -20], far: 330, side: 0 };
const AS_IT_PARKS: Shot = { turn: -13, tilt: 11, zoom: 1.95, at: [0, 18, -6], far: 330, side: 0 };

/** Near the robot, in the room that the card leaves. */
const NEAR: Shot = { turn: -30, tilt: 32, zoom: 3, at: [0, 17, -2], far: 420, side: BESIDE_CARD };

/** Its eyes, face to face with the class. */
const FACE: Shot = { ...NEAR, turn: -17, tilt: 9, zoom: 4.3, at: [0, 15, 12] };

/** When the camera reaches each shot. */
const SHOTS: readonly (readonly [time: number, shot: Shot])[] = [
	[0, FROM_THE_DOOR],
	[3.3, AS_IT_PARKS],
	[5.6, NEAR]
];

/** The scene is beside the card before the film and after it, in the middle while no card shows. */
const SIDES: readonly Key[] = [
	[0, BESIDE_CARD],
	[1.3, 0],
	[3.4, 0],
	[5.6, BESIDE_CARD]
];

/** How long things have lasted at a moment, in seconds; nothing for what hasn't happened. */
export interface FilmTimes {
	/** Since the start of the film. */
	readonly time: number;
	/** Since a point was inspected. */
	readonly answered?: number | undefined;
	/** Since the robot started to talk. */
	readonly talks?: number | undefined;
	/** Since its last word. */
	readonly smiles?: number | undefined;
}

function shotAt(time: number): Shot {
	const along = (pick: (shot: Shot) => number) =>
		alongKeys(
			SHOTS.map(([at, shot]): Key => [at, pick(shot)]),
			time
		);
	return {
		turn: along(({ turn }) => turn),
		tilt: along(({ tilt }) => tilt),
		zoom: along(({ zoom }) => zoom),
		far: along(({ far }) => far),
		at: [along(({ at }) => at[0]), along(({ at }) => at[1]), along(({ at }) => at[2])],
		side: alongKeys(SIDES, time)
	};
}

/** A shot between two others. */
function blendShots(from: Shot, to: Shot, part: number): Shot {
	const at: Point = [
		blend(from.at[0], to.at[0], part),
		blend(from.at[1], to.at[1], part),
		blend(from.at[2], to.at[2], part)
	];
	return {
		turn: blend(from.turn, to.turn, part),
		tilt: blend(from.tilt, to.tilt, part),
		zoom: blend(from.zoom, to.zoom, part),
		far: blend(from.far, to.far, part),
		side: blend(from.side, to.side, part),
		at
	};
}

/** How far the body of the robot leans forward, in degrees. */
function leanAt(time: number): number {
	const [from, to] = FILM.drives;
	const stops = to - LEAN.before;
	const since = time - stops;
	if (since > LEAN.lasts) return 0;
	if (since < 0) return LEAN.degrees * cubicInOut(partOf([blend(from, to, 0.5), stops], time));
	return LEAN.degrees * Math.exp(-LEAN.calms * since) * Math.cos(LEAN.swings * since);
}

/** The robot on its way: how far it is, and how high it bounces. */
function driveAt(time: number): Pick<RobotPose, 'z' | 'up'> {
	const part = partOf(FILM.drives, time);
	const gone =
		part < EVEN_TIME
			? (part / EVEN_TIME) * EVEN_WAY
			: blend(EVEN_WAY, 1, cubicOut((part - EVEN_TIME) / (1 - EVEN_TIME)));
	const z = ROBOT_START * (1 - gone);
	const rolls = part > 0 && part < ROLLS;
	return { z, up: rolls ? BOUNCE.high * Math.abs(Math.sin(z * BOUNCE.often)) : 0 };
}

/** How far its eyes are closed, from 0 to 1. */
function closedAt(time: number): number {
	const round = Math.floor(Math.max(time, 0) / BLINK_ROUND) * BLINK_ROUND;
	return Math.max(0, ...BLINKS.map((at) => 1 - Math.abs(time - round - at) / BLINK_TIME));
}

function eyesAt({ time, answered, talks = 0, smiles }: FilmTimes): Eyes {
	const turned = cubicInOut(partOf(TALKS.eyes, talks));
	const right = alongKeys(
		GAZES.map(([at, value]): Key => [at, value]),
		time
	);
	const up = alongKeys(
		GAZES.map(([at, , value]): Key => [at, value]),
		time
	);
	const isSmiling = smiles !== undefined && smiles < SMILE_TIME;
	const isWide =
		(answered !== undefined && answered < WIDE_TIME) || (time > WIDE[0] && time < WIDE[1]);
	return {
		mood: isSmiling ? 'happy' : isWide ? 'wide' : 'open',
		closed: closedAt(time),
		gaze: [blend(right, GAZE_AT_CLASS[0], turned), blend(up, GAZE_AT_CLASS[1], turned)]
	};
}

/** A moment of the film. */
export function momentAt(times: FilmTimes): Moment {
	const { time, talks = 0 } = times;
	const opened = partOf(FILM.hood, time);
	const closes = cubicInOut(partOf(TALKS.hood, talks));
	return {
		shot: blendShots(shotAt(time), FACE, cubicInOut(partOf(TALKS.camera, talks))),
		shutter:
			SHUTTER_UP * cubicInOut(partOf(FILM.opens, time)) -
			(SHUTTER_UP - SHUTTER.rest) * cubicInOut(partOf(FILM.shuts, time)),
		robot: {
			...driveAt(time),
			lean: leanAt(time),
			hood: opened > 0 ? HOOD_OPEN * pop(opened) * (1 - closes) : 0,
			eyes: eyesAt(times)
		}
	};
}
