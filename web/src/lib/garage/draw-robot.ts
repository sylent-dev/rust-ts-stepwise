// The robot of the film of the garage, painted from its farthest part to its nearest. Its drawing
// is robot-solid.json, read by robot-solid.ts.

import type { Brush } from './brush.ts';
import { inLight } from './paints.ts';
import { ENGINE, EYES, HINGE, ROBOT, WHEEL_PLACES } from './robot-solid.ts';
import { movedBy, type Move, ovalPoints, type Pair, type Point, radians } from './solids.ts';

/** How its eyes look. Left and right are those of its drawing, which faces the viewer. */
export interface Eyes {
	readonly mood: 'open' | 'wide' | 'happy';
	/** How far they are closed, from 0 to 1, when they blink. */
	readonly closed: number;
	/** Where they look, from straight ahead: to the right, then up. */
	readonly gaze: Pair;
}

/** How much of an eye closes: a thin line of it stays. */
const LID = 0.92;

/** How light the walls under the hood are, the one at the back and the one on the side. */
const BAY_LIGHT = { back: 0.2, side: -0.2 } as const;

/** One of its eyes, the left one (`-1`) or the right one (`1`), the zoom giving its line its width. */
function drawEye(brush: Brush, way: -1 | 1, { mood, closed, gaze }: Eyes, zoom: number): void {
	const { middle, at, size, iris, pupil, glint, happy } = EYES;
	const [x, y] = [way * middle[0], middle[1]];
	if (mood === 'happy') {
		const arc = ovalPoints([x, y + happy.up, at], happy.size, happy.arc);
		brush.line(arc, iris, happy.line * zoom);
		return;
	}
	const look = EYES[mood];
	const [wide, high] = [size[0], size[1] * (1 - closed * LID)];
	const oval = (right: number, up: number, half: Pair, color: string) => {
		brush.face(ovalPoints([x + right, y + up, at], half), color);
	};
	oval(0, 0, [wide, high * look.stretch], iris);
	oval(
		gaze[0] - way * pupil.inward,
		gaze[1] + pupil.up,
		[wide * look.pupil[0], high * look.pupil[1]],
		pupil.color
	);
	oval(
		wide * glint.place[0],
		high * glint.place[1],
		[wide * glint.size[0], high * glint.size[1]],
		glint.color
	);
}

/** Under the hood, a hole with its walls: the engine only shows through its opening. */
function drawEngine(brush: Brush, ink: string): void {
	const { bay, block, cylinder, cylinderPlaces } = ENGINE;
	const { left, right, front, back, low, top } = bay;
	const rim: Point[] = [
		[left, top, front],
		[right, top, front],
		[right, top, back],
		[left, top, back]
	];
	brush.within([rim], () => {
		brush.face(rim, bay.ground);
		const backWall: Point[] = [
			[left, low, back],
			[right, low, back],
			[right, top, back],
			[left, top, back]
		];
		brush.face(backWall, inLight(bay.backWall, BAY_LIGHT.back, ink));
		const sideWall: Point[] = [
			[left, low, back],
			[left, low, front],
			[left, top, front],
			[left, top, back]
		];
		brush.face(sideWall, inLight(bay.sideWall, BAY_LIGHT.side, ink));
		brush.solid(block);
		for (const place of cylinderPlaces) brush.solid(cylinder, movedBy(place));
	});
	brush.line([...rim, [left, top, front]], ink, 1);
}

/** Where the hood goes once open by this angle, in degrees: it turns around its rear edge. */
function lifted(open: number): Move {
	const [up, back] = HINGE;
	const [sin, cos] = [Math.sin(radians(open)), Math.cos(radians(open))];
	return ([x, y, z]) => [
		x,
		up + (y - up) * cos + (z - back) * sin,
		back + (z - back) * cos - (y - up) * sin
	];
}

/** What paints the robot. */
export interface RobotBrushes {
	/** The brush of its tracks, and the one of its body, which leans as it brakes. */
	readonly tracks: Brush;
	readonly body: Brush;
	readonly ink: string;
	readonly zoom: number;
}

/**
 * The robot, its hood open by this angle, in degrees. The camera is always on the side of its right
 * track, which is then the nearest.
 */
export function drawRobot(
	{ tracks, body, ink, zoom }: RobotBrushes,
	{ hood, eyes }: { readonly hood: number; readonly eyes: Eyes }
): void {
	tracks.solid(ROBOT.trackLeft);
	body.solid(ROBOT.body);
	body.solid(ROBOT.bumper);
	body.solid(ROBOT.visor);
	drawEye(body, -1, eyes, zoom);
	drawEye(body, 1, eyes, zoom);
	if (hood > 0) drawEngine(body, ink);
	body.solid(ROBOT.hood, lifted(hood));
	tracks.solid(ROBOT.trackRight);
	for (const place of WHEEL_PLACES) {
		tracks.solid(ROBOT.wheel, movedBy(place));
		tracks.solid(ROBOT.hub, movedBy(place));
	}
}
