// The sun of the garage: low behind its wall, it comes in through the door and between the slats of
// the shutter. It is as wide as the real one: each of its rays gives a shade of its own, a little
// aside from the others, so that a shade is sharp at its foot and melts farther away, without any
// filter.

import { DOOR, SHUTTER, slatsFrom, WALL } from './building.ts';
import type { Point } from './solids.ts';

/** How far a shade goes aside and ahead, for each unit of the height of what casts it. */
const SUN = { aside: 0.55, ahead: 2.3 } as const;

/** How many rays it has, and how much they spread. */
const RAYS = 8;
const SPREAD = 0.07;

/** The angle between a ray and the next, in radians: turning so, they fill a disc evenly. */
const RAY_TURN = 2.4;

/** The rays, each by how far its shade goes aside and ahead. */
const SUN_RAYS = Array.from({ length: RAYS }, (_, index) => {
	const spread = Math.sqrt((index + 0.5) / RAYS) * SPREAD;
	return {
		aside: SUN.aside + spread * Math.cos(index * RAY_TURN),
		ahead: SUN.ahead * (1 + spread * Math.sin(index * RAY_TURN))
	};
});

/** Whether going from `a` to `b` then to `c`, on the ground, turns the way that an outline does. */
function turnsAround(a: Point, b: Point, c: Point): boolean {
	return (b[0] - a[0]) * (c[2] - b[2]) - (b[2] - a[2]) * (c[0] - b[0]) > 0;
}

/** A side of the outline of points sorted along the ground, its last point left to the other. */
function sideOf(sorted: readonly Point[]): Point[] {
	const kept: Point[] = [];
	for (const point of sorted) {
		for (;;) {
			const [before, last] = kept.slice(-2);
			if (!before || !last || turnsAround(before, last, point)) break;
			kept.pop();
		}
		kept.push(point);
	}
	return kept.slice(0, -1);
}

/** The outline of points of the ground, always turning the same way. */
export function outlineAround(points: readonly Point[]): Point[] {
	const sorted = [...points].sort((a, b) => a[0] - b[0] || a[2] - b[2]);
	return [...sideOf(sorted), ...sideOf(sorted.reverse())];
}

/**
 * For each ray, the shapes that it leaves dark on the ground, to fill as one (`nonzero`): the solids
 * and the wall turn one way, the door and the slits of the shutter the other way, so that they take
 * the wall away and nothing else. `solids` are the points of each, and `low` is where the shutter
 * stops.
 */
export function sunShades(solids: readonly (readonly Point[])[], low: number): Point[][][] {
	const open: [number, number][] = slatsFrom(low)
		.map((slat): [number, number] => [slat + SHUTTER.slat, slat + SHUTTER.pitch])
		.filter(([, top]) => top <= DOOR.top);
	if (low > 0) open.unshift([0, low]);
	return SUN_RAYS.map(({ aside, ahead }) => {
		const land = ([x, y, z]: Point): Point => [x + y * aside, 0, z + y * ahead];
		const ofWall = (half: number, from: number, to: number) => {
			const corners: Point[] = [
				[-half, from, WALL.front],
				[half, from, WALL.front],
				[half, to, WALL.front],
				[-half, to, WALL.front]
			];
			return outlineAround(corners.map(land));
		};
		return [
			...solids.map((points) => outlineAround(points.map(land))),
			ofWall(WALL.half, 0, WALL.top),
			...open.map(([from, to]) => ofWall(DOOR.half, from, to).reverse())
		];
	});
}

/** How dark each ray leaves the ground, for all of them to leave it as dark as `whole`. */
export function rayShare(whole: number): number {
	return 1 - (1 - whole) ** (1 / RAYS);
}
