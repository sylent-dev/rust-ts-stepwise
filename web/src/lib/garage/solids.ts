// The solids of the film of the garage (see Film of the garage in docs/technical-choices.md),
// without a 3D engine: an outline with rounded corners, pushed along an axis. The camera that looks
// at them is camera.ts.

/** A point of the scene: x to the right of the robot, y up from the ground, z to its front. */
export type Point = readonly [x: number, y: number, z: number];

/** Two numbers of a plane: a place, or a width and a height. */
export type Pair = readonly [number, number];

/** Brings a point of a drawing to its place in the scene. */
export type Move = (point: Point) => Point;

/** A rectangle with rounded corners, in the plane across the axis that it is pushed along. */
export interface Outline {
	readonly size: Pair;
	readonly middle: Pair;
	readonly radius: number;
}

export interface Solid {
	readonly axis: 'x' | 'y' | 'z';
	/** Where it starts and ends along its axis. */
	readonly from: number;
	readonly to: number;
	readonly outline: Outline;
	/** Its color in full light, `#rrggbb`. */
	readonly color: string;
}

/** A flat face of a solid, its normal pointing out of it, one unit long. */
export interface Face {
	readonly points: readonly Point[];
	readonly center: Point;
	readonly normal: Point;
}

/** How many points round off a corner: enough for a wheel seen from near. */
const CORNER_POINTS = 7;

/** How many strokes draw an oval. */
const OVAL_STROKES = 32;

/** The corners of an outline, from the top right: on which side each is, and where its arc starts. */
const CORNERS = [
	{ side: [1, 1], start: 0 },
	{ side: [-1, 1], start: 90 },
	{ side: [-1, -1], start: 180 },
	{ side: [1, -1], start: 270 }
] as const;

/** An angle in degrees, in radians. */
export function radians(degrees: number): number {
	return (degrees * Math.PI) / 180;
}

/** The points of an outline, in its plane. */
export function outlinePoints({ size, middle, radius }: Outline): Pair[] {
	const [width, height] = size;
	const [x, y] = middle;
	return CORNERS.flatMap(({ side: [right, up], start }) =>
		Array.from({ length: CORNER_POINTS }, (_, index): Pair => {
			const angle = radians(start + (index * 90) / (CORNER_POINTS - 1));
			return [
				x + right * (width / 2 - radius) + radius * Math.cos(angle),
				y + up * (height / 2 - radius) + radius * Math.sin(angle)
			];
		})
	);
}

/** An outline laid on the ground. */
export function onGround(outline: Outline): Point[] {
	return outlinePoints(outline).map(([x, z]) => [x, 0, z]);
}

/** Where a point of an outline is once pushed this far along an axis. */
function pushed(axis: Solid['axis'], [a, b]: Pair, far: number): Point {
	switch (axis) {
		case 'x':
			return [far, b, a];
		case 'y':
			return [a, far, b];
		case 'z':
			return [a, b, far];
	}
}

/** The two ends of a solid: its outline where it ends, then where it starts. */
export function endsOf({ axis, from, to, outline }: Solid): readonly [Point[], Point[]] {
	const points = outlinePoints(outline);
	return [
		points.map((point) => pushed(axis, point, to)),
		points.map((point) => pushed(axis, point, from))
	];
}

/** An oval, or an arc of it between two angles in degrees, in a plane that the robot faces. */
export function ovalPoints(
	[x, y, z]: Point,
	[wide, high]: Pair,
	[from, to]: Pair = [0, 360]
): Point[] {
	return Array.from({ length: OVAL_STROKES + 1 }, (_, index) => {
		const angle = radians(from + ((to - from) * index) / OVAL_STROKES);
		return [x + wide * Math.cos(angle), y + high * Math.sin(angle), z];
	});
}

/** Moves a point by this much. */
export function movedBy([a, b, c]: Point): Move {
	return ([x, y, z]) => [x + a, y + b, z + c];
}

/** What leads from a point to another. */
export function between(from: Point, to: Point): Point {
	return [to[0] - from[0], to[1] - from[1], to[2] - from[2]];
}

/** How much two directions agree: above 0 when they point the same way. */
export function agreement(a: Point, b: Point): number {
	return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

/** The pairs of points that follow each other around a shape, the last one before the first. */
export function edgesOf(points: readonly Point[]): [Point, Point][] {
	return points.map((point, index) => [point, points[(index + 1) % points.length] ?? point]);
}

/** The middle of points. */
function centerOf(points: readonly Point[]): Point {
	const sum = points.reduce<Point>(
		([x, y, z], point) => [x + point[0], y + point[1], z + point[2]],
		[0, 0, 0]
	);
	return [sum[0] / points.length, sum[1] / points.length, sum[2] / points.length];
}

/** A flat face of a solid whose middle is known, which tells its outside. */
function faceOf(points: readonly Point[], middle: Point): Face {
	// The sum of the cross products of its edges: it stands on the face, whatever its shape.
	const across = edgesOf(points).reduce<Point>(
		([x, y, z], [a, b]) => [
			x + a[1] * b[2] - a[2] * b[1],
			y + a[2] * b[0] - a[0] * b[2],
			z + a[0] * b[1] - a[1] * b[0]
		],
		[0, 0, 0]
	);
	const center = centerOf(points);
	const outward = agreement(across, between(middle, center)) < 0 ? -1 : 1;
	const long = (Math.hypot(...across) || 1) * outward;
	return { points, center, normal: [across[0] / long, across[1] / long, across[2] / long] };
}

/** The faces of a solid, its points moved: its two ends, then its sides. */
export function facesOf(solid: Solid, move: Move): Face[] {
	const [end, start] = endsOf(solid).map((points) => points.map(move));
	if (!end || !start) return [];
	const middle = centerOf([...end, ...start]);
	const starts = edgesOf(start);
	const sides = edgesOf(end).map(([a, b], index) => {
		const [c, d] = starts[index] ?? [a, b];
		return [a, b, d, c];
	});
	return [end, start, ...sides].map((points) => faceOf(points, middle));
}
