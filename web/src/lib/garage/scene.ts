// The scene of the film of the garage: the robot parks on a slab of the map laid on a white table,
// in front of a wall with a door, in the sun. It is drawn on a canvas at any moment and from any
// camera: a canvas follows the frames of a modest computer, where the same shapes in SVG would not.
// What happens in it is film.ts.

import { Brush } from './brush.ts';
import { CELL, DOOR, SHUTTER, SLAB, SLAB_DEEP, slatsFrom, WALL, WAY } from './building.ts';
import { Camera, type Shot } from './camera.ts';
import { drawRobot, type Eyes } from './draw-robot.ts';
import { type GaragePaints, inLight } from './paints.ts';
import { ROBOT } from './robot-solid.ts';
import {
	endsOf,
	type Move,
	onGround,
	type Outline,
	type Pair,
	type Point,
	radians
} from './solids.ts';
import { rayShare, sunShades } from './sun.ts';

/** How the robot stands. */
export interface RobotPose {
	/** How far it is along its way, 0 once parked, below 0 before. */
	readonly z: number;
	/** How high it bounces as it goes. */
	readonly up: number;
	/** How far its body leans forward as it brakes, in degrees. */
	readonly lean: number;
	/** How far its hood is open, in degrees. */
	readonly hood: number;
	readonly eyes: Eyes;
}

/** A moment of the film: all that its picture shows. */
export interface Moment {
	readonly shot: Shot;
	/** How high above the ground the shutter stops. */
	readonly shutter: number;
	readonly robot: RobotPose;
}

/** The width of the picture, in its own units, whatever the size of the canvas: its lines follow. */
export const PICTURE_WIDTH = 400;

/** The ink around the slab and the wall, in units of the picture, seen from near. */
const INK_LINES = { slab: 2.5, wall: 1 } as const;

/** How thin the ink gets from afar: what is left of it at a zoom of 0, and what each zoom gives back. */
const THIN = { least: 0.34, zoom: 0.22 } as const;

/** The top of the slab, a little under the ground, so that the floor covers its edge. */
const SLAB_TOP = -0.2;

/** The lines of the map, in units of the picture, and how far apart the thicker ones are. */
const MAP_LINES = { fine: 1, thick: 2, apart: 4 * CELL } as const;

/** How far the lines go from the middle of the slab, then, along the way in, from its last line. */
const LINES_REACH = 4 * CELL;

/** What the sun leaves dark, from 0 to 1. */
const SHADE = 0.13;

/** How light each side of the wall is, from -1 to 1, and its slats, one in two. */
const WALL_LIGHT = { front: 0.3, side: -0.4, top: 0.7 } as const;
const SLAT_LIGHT = { even: 0.3, odd: 0.6 } as const;

/** How far behind the front of the wall the shutter hangs. */
const SHUTTER_DEEP = 2;

/** How far inside the door what is already drawn there is kept, clear of the ink on its sides. */
const OPENING_INSET = 1;

/**
 * The two shadows of the slab on the table, a tight one and a wide one: how much larger than it each
 * is, how far aside, how soft, for the zoom of the camera, and how dark.
 */
const TABLE_SHADOWS = [
	{ grown: 0, aside: [2, 3], soft: 3.15, dark: 0.22 },
	{ grown: 6, aside: [7, 9], soft: 11.2, dark: 0.3 }
] as const;

/** The shade where the tracks touch the ground: sheets laid one over the other, each wider. */
const TOUCH = { sheets: 8, wider: 1.8, width: 38, height: 32, radius: 6, dark: 0.035 } as const;

/** The middle of that shade, a little away from the sun. */
const TOUCH_MIDDLE: Pair = [1.5, 1];

/** The height that the robot leans around, and how far its back is behind its middle. */
const LEANS_AT = 6;
const ROBOT_BACK = 21;

/** Numbers from `from` to `to` included, a cell after another. */
function everyCell(from: number, to: number): number[] {
	return Array.from(
		{ length: Math.floor((to - from) / CELL) + 1 },
		(_, index) => from + index * CELL
	);
}

/** The edges of an outline on the ground. */
function edges({ size: [width, height], middle: [x, z] }: Outline) {
	return {
		left: x - width / 2,
		right: x + width / 2,
		back: z - height / 2,
		front: z + height / 2
	};
}

/** What draws a moment: its canvas, its brush and what every part of it follows. */
interface Stage {
	readonly context: CanvasRenderingContext2D;
	readonly size: Pair;
	readonly camera: Camera;
	readonly paints: GaragePaints;
	/** From afar the ink is thinner, or it would fill what it outlines. */
	readonly thin: number;
	/** Brings the robot to its place on its way. */
	readonly parked: Move;
}

/**
 * The table: the shadow of the slab, then the slab. A canvas only fades the shadow of what it
 * draws: the slab is drawn far out of the picture, and its shadow alone falls in it.
 */
function drawTable({ context, size: [width], camera, paints, thin }: Stage): void {
	// A shadow doesn't follow the scale of the canvas: it is given in its pixels.
	const pixels = context.getTransform().a;
	const away = 4 * width;
	const shadow = new Brush(context, camera, { ink: paints.ink });
	context.save();
	context.translate(-away, 0);
	context.shadowOffsetX = away * pixels;
	context.shadowColor = paints.shadow;
	for (const { grown, aside, soft, dark } of TABLE_SHADOWS) {
		context.shadowBlur = soft * camera.zoom * pixels;
		const under = [SLAB, WAY].map((outline) =>
			onGround({
				...outline,
				size: [outline.size[0] + grown, outline.size[1] + grown],
				middle: [outline.middle[0] + aside[0], outline.middle[1] + aside[1]]
			}).map(([x, , z]): Point => [x, -SLAB_DEEP, z])
		);
		shadow.shapes(under, paints.ink, { alpha: dark });
	}
	context.restore();

	const brush = new Brush(context, camera, { ink: paints.ink, border: INK_LINES.slab * thin });
	const slab = { axis: 'y', from: SLAB_TOP - SLAB_DEEP, to: SLAB_TOP, color: paints.slab } as const;
	for (const outline of [WAY, SLAB]) brush.solid({ ...slab, outline });
}

/** The lines of the map, on the floor, one in four thicker. */
function drawLines(brush: Brush, color: string, thin: number): void {
	const [slab, way] = [edges(SLAB), edges(WAY)];
	for (const at of everyCell(-LINES_REACH, LINES_REACH)) {
		const width = (at % MAP_LINES.apart === 0 ? MAP_LINES.thick : MAP_LINES.fine) * thin;
		const across = at + SLAB.middle[1];
		brush.line(
			[
				[slab.left, 0, across],
				[slab.right, 0, across]
			],
			color,
			width
		);
		const back = Math.abs(at) < way.right ? way.back : slab.back;
		brush.line(
			[
				[at, 0, back],
				[at, 0, slab.front]
			],
			color,
			width
		);
	}
	// From the last line of the slab, back along the way in.
	const last = SLAB.middle[1] - LINES_REACH;
	for (const at of everyCell(last - LINES_REACH, last)) {
		brush.line(
			[
				[way.left, 0, at],
				[way.right, 0, at]
			],
			color,
			MAP_LINES.fine * thin
		);
	}
}

/** The floor in the sun, then what the sun leaves dark. */
function drawFloor({ context, camera, paints, thin, parked }: Stage, shutter: number): void {
	const brush = new Brush(context, camera, { ink: paints.ink });
	const floor = [SLAB, WAY].map(onGround);
	brush.within(floor, () => {
		brush.shapes(floor, paints.sun);
		drawLines(brush, paints.line, thin);
		const solids = [ROBOT.trackLeft, ROBOT.trackRight, ROBOT.body, ROBOT.visor].map((solid) =>
			endsOf(solid).flat().map(parked)
		);
		for (const shapes of sunShades(solids, shutter)) {
			brush.shapes(shapes, paints.shade, { alpha: rayShare(SHADE) });
		}
		const { sheets, wider, width, height, radius, dark } = TOUCH;
		for (let sheet = 0; sheet < sheets; sheet += 1) {
			const grown = sheet * wider;
			const outline: Outline = {
				size: [width + grown, height + grown],
				middle: TOUCH_MIDDLE,
				radius: radius + sheet
			};
			const touched = onGround(outline)
				.map(parked)
				.map(([a, , b]): Point => [a, 0, b]);
			brush.shapes([touched], paints.ink, { alpha: dark });
		}
	});
}

/** The wall, its door, and its shutter, which stops at `low`. */
function drawWall({ context, camera, paints, thin }: Stage, low: number): void {
	const brush = new Brush(context, camera, { ink: paints.ink });
	const line = INK_LINES.wall * thin;
	const { front, half, top, deep } = WALL;
	const back = front - deep;
	const wall = (light: number) => inLight(paints.wall, light, paints.ink);
	/** The edge of the wall at `x`, up to `high`, its front turned to the right (`1`) or the left. */
	const side = (x: number, high: number, way: -1 | 1) => {
		if (!camera.sees([way, 0, 0], [x, high / 2, front])) return;
		const edge: Point[] = [
			[x, 0, front],
			[x, high, front],
			[x, high, back],
			[x, 0, back]
		];
		brush.face(edge, wall(WALL_LIGHT.side), { line });
	};
	side(-DOOR.half, DOOR.top, 1);
	side(DOOR.half, DOOR.top, -1);
	for (const [index, from] of slatsFrom(low).entries()) {
		const to = Math.min(DOOR.top, from + SHUTTER.slat);
		const z = front - SHUTTER_DEEP;
		const light = index % 2 === 0 ? SLAT_LIGHT.even : SLAT_LIGHT.odd;
		const slat: Point[] = [
			[-DOOR.half, from, z],
			[DOOR.half, from, z],
			[DOOR.half, to, z],
			[-DOOR.half, to, z]
		];
		brush.face(slat, inLight(paints.shutter, light, paints.ink), { line });
	}
	side(half, top, 1);
	side(-half, top, -1);
	if (camera.sees([0, 1, 0], [0, top, front])) {
		const edge: Point[] = [
			[-half, top, front],
			[half, top, front],
			[half, top, back],
			[-half, top, back]
		];
		brush.face(edge, wall(WALL_LIGHT.top), { line });
	}
	// Its front, in one shape that goes around its door.
	const around: Point[] = [
		[-half, 0, front],
		[-DOOR.half, 0, front],
		[-DOOR.half, DOOR.top, front],
		[DOOR.half, DOOR.top, front],
		[DOOR.half, 0, front],
		[half, 0, front],
		[half, top, front],
		[-half, top, front]
	];
	brush.face(around, wall(WALL_LIGHT.front), { line });
}

/** The robot, or only what is in front of a plane across its way. */
function drawParkedRobot(
	{ context, camera, paints, parked }: Stage,
	robot: RobotPose,
	plane?: number
): void {
	const [sin, cos] = [Math.sin(radians(robot.lean)), Math.cos(radians(robot.lean))];
	const leaning: Move = ([x, y, z]) =>
		parked([x, LEANS_AT + (y - LEANS_AT) * cos - z * sin, z * cos + (y - LEANS_AT) * sin]);
	const brushOf = (move: Move) => new Brush(context, camera, { ink: paints.ink, move, plane });
	drawRobot(
		{ tracks: brushOf(parked), body: brushOf(leaning), ink: paints.ink, zoom: camera.zoom },
		robot
	);
}

/** Draws a moment of the film, in a picture of this size in its units (`PICTURE_WIDTH`). */
export function drawScene(
	context: CanvasRenderingContext2D,
	size: Pair,
	{ shot, shutter, robot }: Moment,
	paints: GaragePaints
): void {
	const [width, height] = size;
	const camera = new Camera(shot, [width / 2 + shot.side, height / 2]);
	const stage: Stage = {
		context,
		size,
		camera,
		paints,
		thin: Math.min(1, THIN.least + shot.zoom * THIN.zoom),
		parked: ([x, y, z]) => [x, y + robot.up, z + robot.z]
	};
	context.clearRect(0, 0, width, height);
	context.lineJoin = 'round';
	context.lineCap = 'round';
	drawTable(stage);
	drawFloor(stage, shutter);

	// The robot behind the wall, which covers it, then again its front once it is through the door.
	const isThrough = robot.z - ROBOT_BACK > WALL.front;
	if (!isThrough) drawParkedRobot(stage, robot);
	drawWall(stage, shutter);
	if (isThrough) {
		drawParkedRobot(stage, robot);
		return;
	}
	// Under the shutter, the door is open: what is drawn there already stays as it is.
	const half = DOOR.half - OPENING_INSET;
	const opening: Point[] = [
		[-half, 0, WALL.front],
		[half, 0, WALL.front],
		[half, shutter, WALL.front],
		[-half, shutter, WALL.front]
	];
	new Brush(context, camera, { ink: paints.ink }).outside(opening, size, () => {
		drawParkedRobot(stage, robot, WALL.front);
	});
}
