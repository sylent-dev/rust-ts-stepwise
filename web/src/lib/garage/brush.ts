// The brush of the garage: it paints the shapes of the scene on a canvas as a camera sees them, one
// over the other, from the farthest to the nearest.

import type { Camera } from './camera.ts';
import { inLight } from './paints.ts';
import {
	agreement,
	edgesOf,
	type Face,
	facesOf,
	type Move,
	type Pair,
	type Point,
	type Solid
} from './solids.ts';

/**
 * Where the light comes from, for the eye of the viewer, one unit long: from the left, above, a
 * little in front.
 */
const LIGHT: Point = [-0.45, 0.75, 0.48];

/** The line in the color of a face around it, which closes the gap that two faces would leave. */
const SEAM = 0.7;

/** What is laid on a canvas: shapes filled as one, with a line around them or none. */
interface Paint {
	readonly line?: number;
	readonly ink?: string;
	readonly alpha?: number;
}

export interface BrushOptions {
	/** The ink, which outlines the solids and darkens their faces away from the light. */
	readonly ink: string;
	/** The line of ink around each solid; none by default. */
	readonly border?: number;
	/** Brings what is painted to its place in the scene. */
	readonly move?: Move;
	/** Only what is in front of this plane across the way of the robot shows, if it is given. */
	readonly plane?: number | undefined;
}

/** What is in front of a plane across the way of the robot, of a shape that may cross it. */
export function cutAt(points: readonly Point[], plane: number): Point[] {
	return edgesOf(points).flatMap(([a, b]) => {
		const [isIn, isNextIn] = [a[2] > plane, b[2] > plane];
		const kept = isIn ? [a] : [];
		if (isIn === isNextIn) return kept;
		const part = (plane - a[2]) / (b[2] - a[2]);
		return [...kept, [a[0] + (b[0] - a[0]) * part, a[1] + (b[1] - a[1]) * part, plane]];
	});
}

export class Brush {
	readonly #context: CanvasRenderingContext2D;
	readonly #camera: Camera;
	readonly #ink: string;
	readonly #border: number;
	readonly #move: Move;
	readonly #plane: number | undefined;

	constructor(
		context: CanvasRenderingContext2D,
		camera: Camera,
		{ ink, border = 0, move = (point) => point, plane }: BrushOptions
	) {
		this.#context = context;
		this.#camera = camera;
		this.#ink = ink;
		this.#border = border;
		this.#move = move;
		this.#plane = plane;
	}

	/** Shapes filled as one, whose points are already at their place. */
	shapes(
		shapes: readonly (readonly Point[])[],
		color: string,
		{ line = 0, ink = this.#ink, alpha = 1 }: Paint = {}
	): void {
		const context = this.#context;
		context.beginPath();
		for (const points of shapes) this.#trace(points, true);
		context.globalAlpha = alpha;
		context.fillStyle = color;
		context.fill();
		if (line > 0) {
			context.strokeStyle = ink;
			context.lineWidth = line;
			context.stroke();
		}
		context.globalAlpha = 1;
	}

	/** A flat shape. */
	face(points: readonly Point[], color: string, paint?: Paint): void {
		this.shapes([this.#cut(points.map(this.#move))], color, paint);
	}

	/** An open line, this wide in the picture: left out when the plane cuts it. */
	line(points: readonly Point[], color: string, width: number): void {
		const plane = this.#plane;
		const placed = points.map(this.#move);
		if (plane !== undefined && placed.some(([, , z]) => z < plane)) return;
		const context = this.#context;
		context.beginPath();
		this.#trace(placed, false);
		context.strokeStyle = color;
		context.lineWidth = width;
		context.stroke();
	}

	/** A solid in its light, each of its points moved by `place` before the move of the brush. */
	solid(solid: Solid, place: Move = (point) => point): void {
		const faces = facesOf(solid, (point) => this.#move(place(point)))
			.filter(({ normal, center }) => this.#camera.sees(normal, center))
			.map((face): Face => ({ ...face, points: this.#cut(face.points) }))
			.filter(({ points }) => points.length > 2);
		if (this.#border > 0) {
			const outline = faces.map(({ points }) => points);
			this.shapes(outline, this.#ink, { line: this.#border });
		}
		// The faces of one tone are filled as one.
		const tones = new Map<string, (readonly Point[])[]>();
		for (const { points, normal } of faces) {
			const light = agreement(this.#camera.look(normal), LIGHT);
			const tone = inLight(solid.color, light, this.#ink);
			const shapes = tones.get(tone) ?? [];
			shapes.push(points);
			tones.set(tone, shapes);
		}
		for (const [tone, shapes] of tones) this.shapes(shapes, tone, { line: SEAM, ink: tone });
	}

	/** What `draw` paints only shows on these shapes, or through them as through an opening. */
	within(shapes: readonly (readonly Point[])[], draw: () => void): void {
		this.#clipped('nonzero', draw, () => {
			for (const points of shapes) this.#trace(points.map(this.#move), true);
		});
	}

	/** What `draw` paints only shows out of a shape, in a picture of this size. */
	outside(points: readonly Point[], [width, height]: Pair, draw: () => void): void {
		this.#clipped('evenodd', draw, () => {
			this.#context.rect(0, 0, width, height);
			this.#trace(points.map(this.#move), true);
		});
	}

	/** What `draw` paints only shows in what `outline` traces, filled by this rule. */
	#clipped(rule: CanvasFillRule, draw: () => void, outline: () => void): void {
		const context = this.#context;
		context.save();
		context.beginPath();
		outline();
		context.clip(rule);
		draw();
		context.restore();
	}

	#cut(points: readonly Point[]): readonly Point[] {
		return this.#plane === undefined ? points : cutAt(points, this.#plane);
	}

	#trace(points: readonly Point[], closed: boolean): void {
		for (const [index, point] of points.entries()) {
			const [x, y] = this.#camera.project(point);
			if (index === 0) this.#context.moveTo(x, y);
			else this.#context.lineTo(x, y);
		}
		if (closed) this.#context.closePath();
	}
}
