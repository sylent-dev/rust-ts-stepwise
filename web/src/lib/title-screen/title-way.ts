// The way of the robot in the scene of the title screen (see Title screen in specs.md), and its
// speed along it, as the mock-up draws them (block-title-scene.js of the mock-up of the interface):
// in from the left at the height of the name, past its end, a half-turn down, back along the
// bottom, a quarter turn up, and up to the place of the head. Pure, in the pixels of the screen.

/** A place on the screen, in pixels from its top left corner. */
export interface Point {
	readonly x: number;
	readonly y: number;
}

/**
 * A place on the way, and the direction the robot goes there: an angle in radians, 0 to the right,
 * growing clockwise on the screen, whose `y` goes down.
 */
export interface WayPoint extends Point {
	readonly angle: number;
}

/** A straight part of the way. */
interface Line {
	readonly kind: 'line';
	readonly from: Point;
	readonly to: Point;
	readonly length: number;
}

/** A part of the way that turns clockwise around its center, from the angle `start`. */
interface Arc {
	readonly kind: 'arc';
	readonly center: Point;
	readonly radius: number;
	readonly start: number;
	readonly length: number;
}

/** The way, part after part, and its whole length, in pixels. */
export interface Way {
	readonly parts: readonly (Line | Arc)[];
	readonly length: number;
}

/**
 * The lengths of the way, in pixels for a robot of 140, as the mock-up draws it at the size of the
 * name of 96 pixels: they grow with the robot. Where it comes in, left of the screen; how far it
 * goes past the end of the name; the radius of its last turn, up.
 */
const WAY = { robot: 140, start: -120, past: 40, up: 110 } as const;

function line(from: Point, to: Point): Line {
	return { kind: 'line', from, to, length: Math.hypot(to.x - from.x, to.y - from.y) };
}

function arc(center: Point, radius: number, start: number, sweep: number): Arc {
	return { kind: 'arc', center, radius, start, length: radius * sweep };
}

/**
 * The way of the robot, which ends where it parks, on the place of the head: `park`, its center;
 * `nameEnd`, the right edge of the name; `height`, the height of the screen; `robot`, the size of
 * the robot, whose half stays inside the screen at the bottom of the loop.
 */
export function titleWay(park: Point, nameEnd: number, height: number, robot: number): Way {
	const grow = robot / WAY.robot;
	const { x, y } = park;
	const turn = Math.max(0, (height - robot / 2 - y) / 2);
	const bottom = y + 2 * turn;
	// The last turn never brings the robot below the place of the head.
	const up = Math.min(WAY.up * grow, 2 * turn);
	const end = nameEnd + WAY.past * grow;
	const parts = [
		line({ x: WAY.start * grow, y }, { x: end, y }),
		arc({ x: end, y: y + turn }, turn, -Math.PI / 2, Math.PI),
		line({ x: end, y: bottom }, { x: x + up, y: bottom }),
		arc({ x: x + up, y: bottom - up }, up, Math.PI / 2, Math.PI / 2),
		line({ x, y: bottom - up }, park)
	];
	return { parts, length: parts.reduce((sum, part) => sum + part.length, 0) };
}

/** Where the robot stands at a distance along the way, kept on the way. */
export function wayPoint(way: Way, distance: number): WayPoint {
	let left = Math.min(Math.max(0, distance), way.length);
	let last: WayPoint = { x: 0, y: 0, angle: 0 };
	for (const part of way.parts) {
		const along = Math.min(left, part.length);
		last = pointOn(part, along);
		if (left <= part.length) return last;
		left -= part.length;
	}
	return last;
}

/**
 * How many letters the robot has passed at a distance along the way, from the middle of each
 * letter, in the pixels of the screen: the first part of the way crosses the name, so that a frame
 * that comes late, the robot already far past the name, still shows them all.
 */
export function lettersPassed(middles: readonly number[], way: Way, distance: number): number {
	const across = way.parts[0]?.length ?? 0;
	const { x } = wayPoint(way, Math.min(distance, across));
	return middles.filter((middle) => middle <= x).length;
}

function pointOn(part: Line | Arc, along: number): WayPoint {
	if (part.kind === 'line') {
		const share = part.length > 0 ? along / part.length : 0;
		const { from, to } = part;
		return {
			x: from.x + (to.x - from.x) * share,
			y: from.y + (to.y - from.y) * share,
			angle: Math.atan2(to.y - from.y, to.x - from.x)
		};
	}
	const angle = part.start + (part.radius > 0 ? along / part.radius : 0);
	return {
		x: part.center.x + part.radius * Math.cos(angle),
		y: part.center.y + part.radius * Math.sin(angle),
		angle: angle + Math.PI / 2
	};
}

/**
 * A cubic Bézier curve, as the CSS `cubic-bezier(x1, y1, x2, y2)`: the share of the time on `x`,
 * the share of the way on `y`. With its four values between 0 and 1, the robot never goes back.
 */
export type Curve = readonly [x1: number, y1: number, x2: number, y2: number];

/** One coordinate of the curve at `s`, from 0 to 1, from its two control values. */
function bezier(first: number, second: number, s: number): number {
	return 3 * first * s * (1 - s) ** 2 + 3 * second * s * s * (1 - s) + s ** 3;
}

/** The `s` at which a coordinate of the curve, which only grows, reaches `target`. */
function solve(first: number, second: number, target: number): number {
	let [low, high] = [0, 1];
	for (let round = 0; round < 30; round += 1) {
		const s = (low + high) / 2;
		if (bezier(first, second, s) < target) low = s;
		else high = s;
	}
	return (low + high) / 2;
}

/** The share of the way done at a share of the time, both from 0 to 1. */
export function wayDone([x1, y1, x2, y2]: Curve, time: number): number {
	const share = Math.min(1, Math.max(0, time));
	return bezier(y1, y2, solve(x1, x2, share));
}

/** The share of the time at which the robot has done a share of the way: the inverse. */
export function timeDone([x1, y1, x2, y2]: Curve, way: number): number {
	const share = Math.min(1, Math.max(0, way));
	return bezier(x1, x2, solve(y1, y2, share));
}
