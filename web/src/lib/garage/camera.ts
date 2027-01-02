// The camera of the film of the garage: where a point of the scene falls in the picture, in
// perspective, and which faces turn their front to it.

import { agreement, between, type Pair, type Point, radians } from './solids.ts';

/** How the scene is filmed. */
export interface Shot {
	/** How far the camera has gone around the robot, in degrees; to its left below 0. */
	readonly turn: number;
	/** How high it looks from, in degrees: 0 from the ground, 90 from above. */
	readonly tilt: number;
	/** How many units of the picture a unit of the scene takes, where the camera looks. */
	readonly zoom: number;
	/** The point that it looks at. */
	readonly at: Point;
	/** How far from that point it stands: the nearer, the stronger the perspective. */
	readonly far: number;
	/** How far that point is to the right of the middle of the picture. */
	readonly side: number;
}

/** The nearest that a point comes to the camera, for its distance: nothing goes behind it. */
const NEAREST = 0.08;

export class Camera {
	readonly zoom: number;
	readonly #at: Point;
	readonly #far: number;
	readonly #middle: Pair;
	readonly #turn: { readonly sin: number; readonly cos: number };
	readonly #tilt: { readonly sin: number; readonly cos: number };

	/** The camera of a shot, whose point looked at falls at `middle` in the picture. */
	constructor({ turn, tilt, zoom, at, far }: Shot, middle: Pair) {
		this.zoom = zoom;
		this.#at = at;
		this.#far = far;
		this.#middle = middle;
		this.#turn = { sin: Math.sin(radians(turn)), cos: Math.cos(radians(turn)) };
		this.#tilt = { sin: Math.sin(radians(tilt)), cos: Math.cos(radians(tilt)) };
	}

	/** A direction of the scene, as the camera sees it: to the right, up, then toward it. */
	look([x, y, z]: Point): Point {
		const side = x * this.#turn.cos + z * this.#turn.sin;
		const depth = z * this.#turn.cos - x * this.#turn.sin;
		return [
			side,
			y * this.#tilt.cos - depth * this.#tilt.sin,
			y * this.#tilt.sin + depth * this.#tilt.cos
		];
	}

	/** Where a point of the scene falls in the picture. */
	project(point: Point): Pair {
		const [side, up, depth] = this.look(between(this.#at, point));
		const scale = (this.zoom * this.#far) / Math.max(this.#far - depth, this.#far * NEAREST);
		return [this.#middle[0] + side * scale, this.#middle[1] - up * scale];
	}

	/** Whether a face turns its front to the camera. */
	sees(normal: Point, center: Point): boolean {
		const toCamera = between(this.look(between(this.#at, center)), [0, 0, this.#far]);
		return agreement(this.look(normal), toCamera) > 0;
	}
}
