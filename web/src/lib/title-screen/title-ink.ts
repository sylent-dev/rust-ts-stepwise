// The ink of the robot in the scene of the title screen (see Title screen in specs.md), tuned by eye
// by the owner on the mock-up (block-title-scene.js of the mock-up of the interface, 2026-12-06):
// a stroke of discs along the way, which a filter of the page flows into one liquid stroke, drops
// thrown on its sides, and drips that run down from it, a drop at the end of each. It goes piece
// by piece, each piece lasting a time of its own, and is all gone once the head is there. The same
// at every run: its chances are drawn from the place of each point along the way. Its sizes are
// those of letters of 96 pixels, and grow with the name.

/** The ink, for letters of 96 pixels: its sizes grow with the name. */
export const INK = {
	/** The size of the letters that the ink was tuned for, in pixels. */
	letters: 96,
	/** The width of the stroke, for the height of the letters (their font size). */
	width: 0.8,
	/** The pixels between two points of the ink, along the way. */
	step: 2,
	/** The points of a piece of ink, which goes on its own. */
	piece: 26,
	/** How long a piece may stay, at most, in milliseconds. */
	lasts: 1200,
	/** How long it takes to shrink away, breaking into drops, in milliseconds. */
	shrink: 320,
	/** How far its blobs stray across the stroke, from one side to the other, for its width. */
	stray: 0.07,
	/** The share of its points that throw a drop beside it. */
	drops: 0.012,
	/** How far past its edge a drop lands, at least, in pixels. */
	gap: 6,
	/** How much farther, at most, for its width. */
	throw: 0.27,
	/** The radius of a drop, at least, and at most that much more, in pixels. */
	drop: [3, 8],
	/** The share of its points, where it goes across, from which a drip runs down. */
	drips: 0.08,
	/** How thick a drip is, at least, and at most that much more, in pixels. */
	thick: [7, 8],
	/** How long a drip runs, at least, and at most that much more, in pixels. */
	run: [45, 74],
	/** How long a drip takes to run out, slowing down, in milliseconds. */
	pace: 1100,
	/**
	 * The blur of the filter that makes it liquid, in pixels: how viscous it looks, between an ink
	 * that holds in threads and one that parts into drops.
	 */
	blur: 7.55
} as const;

/** The blur of the filter that makes the ink liquid, for letters of this size, in pixels. */
export function inkBlur(letters: number): number {
	return (INK.blur * letters) / INK.letters;
}

/**
 * The pixels between two points of the ink, for letters of this size: farther apart for larger
 * letters, so that its pieces, its drops and its drips, counted in points, grow with the rest.
 */
export function inkStep(letters: number): number {
	return (INK.step * letters) / INK.letters;
}

/**
 * A point of the ink: where the robot passed, the normal of its way there (`nx`, `ny`, to its
 * right), when it passed, in milliseconds from the start of the scene, and its number along the
 * way, from 0.
 */
export interface InkPoint {
	readonly x: number;
	readonly y: number;
	readonly nx: number;
	readonly ny: number;
	readonly at: number;
	readonly index: number;
}

/** What the ink draws with: the part of a canvas that it uses. */
export type InkPaint = Pick<
	CanvasRenderingContext2D,
	'beginPath' | 'arc' | 'fill' | 'moveTo' | 'lineTo' | 'stroke'
> & { lineWidth: number };

/** A number between 0 and 1 drawn from a seed, the same at every run. */
function chance(seed: number): number {
	const value = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
	return value - Math.floor(value);
}

/** A smooth wobble along the ink, between 0 and 1. */
function wobble(index: number): number {
	return 0.5 + 0.25 * Math.sin(index * 0.37) + 0.25 * Math.sin(index * 0.13 + 1.7);
}

function clamp(value: number): number {
	return Math.max(0, Math.min(1, value));
}

/**
 * How much of the piece of a point is left at a time: 1 while it lasts, then less as it shrinks
 * away, 0 once gone. Each piece lasts a time of its own; once the robot has parked, every piece is
 * gone by `until`, still one after the other, so that the whole screen is there at once.
 */
export function inkLeft(point: InkPoint, time: number, until: number): number {
	const own = chance(Math.floor(point.index / INK.piece) + 300);
	const end = Math.min(
		point.at + INK.lasts * (0.5 + 0.5 * own),
		until - (1 - own) * INK.shrink * 1.5
	);
	return clamp((end - time) / INK.shrink);
}

function disc(paint: InkPaint, x: number, y: number, radius: number): void {
	if (radius <= 0.3) return;
	paint.beginPath();
	paint.arc(x, y, radius, 0, 2 * Math.PI);
	paint.fill();
}

/**
 * The stroke: discs along the way, their size wobbling and their place straying a little, and drops
 * thrown on its sides. `letters`, the size of the letters of the name, in pixels.
 */
export function drawInk(
	paint: InkPaint,
	points: readonly InkPoint[],
	time: number,
	letters: number,
	until: number
): void {
	const width = letters * INK.width;
	const grow = letters / INK.letters;
	for (const point of points) {
		const left = inkLeft(point, time, until);
		if (left <= 0) continue;
		if (point.index % 3 === 0) {
			const stray = (chance(point.index + 100) - 0.5) * INK.stray * width;
			const radius = (width / 2) * (0.85 + 0.3 * wobble(point.index)) * left;
			disc(paint, point.x + point.nx * stray, point.y + point.ny * stray, radius);
		}
		if (chance(point.index + 500) < INK.drops) {
			const side = chance(point.index + 600) < 0.5 ? -1 : 1;
			const away =
				side * (width / 2 + INK.gap * grow + chance(point.index + 700) * INK.throw * width);
			const radius = (INK.drop[0] + chance(point.index + 800) * INK.drop[1]) * grow * left;
			disc(paint, point.x + point.nx * away, point.y + point.ny * away, radius);
		}
	}
}

/**
 * The drips: they run down from the lower edge of the stroke where it goes across, slowing down as
 * they run out, a drop at the end of each; they go with their piece. `letters`, the size of the
 * letters of the name, in pixels.
 */
export function drawDrips(
	paint: InkPaint,
	points: readonly InkPoint[],
	time: number,
	letters: number,
	until: number
): void {
	const width = letters * INK.width;
	const grow = letters / INK.letters;
	for (const point of points) {
		if (chance(point.index + 900) > INK.drips || Math.abs(point.nx) > 0.5) continue;
		const thick =
			(INK.thick[0] + chance(point.index + 990) * INK.thick[1]) *
			grow *
			inkLeft(point, time, until);
		if (thick <= 0.3) continue;
		const top = point.y + width * 0.38;
		const length = (INK.run[0] + chance(point.index + 950) * INK.run[1]) * grow;
		const end = top + length * (1 - (1 - clamp((time - point.at) / INK.pace)) ** 2);
		paint.lineWidth = thick;
		paint.beginPath();
		paint.moveTo(point.x, top);
		paint.lineTo(point.x, end);
		paint.stroke();
		disc(paint, point.x, end, thick * 0.7);
	}
}
