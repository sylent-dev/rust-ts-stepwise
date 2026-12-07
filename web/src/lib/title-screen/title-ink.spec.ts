import { describe, expect, it } from 'vitest';
import {
	drawDrips,
	drawInk,
	INK,
	inkBlur,
	inkLeft,
	inkStep,
	type InkPaint,
	type InkPoint
} from './title-ink.ts';

/** A call made to the canvas: its name and its figures. */
interface PaintCall {
	readonly name: string;
	readonly figures: readonly unknown[];
}

/**
 * A canvas that writes down each call made to it, with its figures, and each width of a line, and
 * counts the discs and the lines drawn.
 */
function countingPaint(): InkPaint & { calls: PaintCall[]; discs: number; lines: number } {
	const calls: PaintCall[] = [];
	const call =
		(name: string) =>
		(...figures: unknown[]) => {
			calls.push({ name, figures });
		};
	return {
		calls,
		get discs() {
			return calls.filter(({ name }) => name === 'arc').length;
		},
		get lines() {
			return calls.filter(({ name }) => name === 'lineTo').length;
		},
		set lineWidth(width: number) {
			calls.push({ name: 'lineWidth', figures: [width] });
		},
		get lineWidth() {
			return 0;
		},
		beginPath: call('beginPath'),
		arc: call('arc'),
		fill: call('fill'),
		moveTo: call('moveTo'),
		lineTo: call('lineTo'),
		stroke: call('stroke')
	};
}

/**
 * The points of a stroke across the screen, the robot passing one every 4 milliseconds, for
 * letters of this size: its points as far apart as the scene puts them, at a height that grows with
 * them.
 */
function stroke(count: number, letters: number = INK.letters): InkPoint[] {
	return Array.from({ length: count }, (_, index) => ({
		x: index * inkStep(letters),
		y: (300 * letters) / INK.letters,
		nx: 0,
		ny: 1,
		at: index * 4,
		index
	}));
}

describe('the ink', () => {
	const points = stroke(300);

	it('lasts while its piece lasts, then is gone', () => {
		for (const point of points) {
			expect(inkLeft(point, point.at, Infinity)).toBe(1);
			expect(inkLeft(point, point.at + INK.lasts, Infinity)).toBe(0);
		}
	});

	it('goes piece by piece, not all at once', () => {
		const moment = 1000;
		const lefts = new Set(points.map((point) => inkLeft(point, moment, Infinity)));
		expect(lefts.size).toBeGreaterThan(2);
	});

	it('is all gone once the head is there', () => {
		const until = 1500;
		for (const point of points) expect(inkLeft(point, until, until)).toBe(0);
		const paint = countingPaint();
		drawInk(paint, points, until, 96, until);
		drawDrips(paint, points, until, 96, until);
		expect(paint.discs + paint.lines).toBe(0);
	});

	it('draws a stroke, drops beside it and drips under it while it lasts', () => {
		// Every piece lasts half of its longest time at least.
		const fresh = stroke(150);
		const time = fresh.at(-1)?.at ?? 0;
		expect(time).toBeLessThan(INK.lasts / 2);
		const paint = countingPaint();
		drawInk(paint, fresh, time, 96, Infinity);
		expect(paint.discs).toBeGreaterThanOrEqual(fresh.length / 3);
		drawDrips(paint, fresh, time, 96, Infinity);
		expect(paint.lines).toBeGreaterThan(0);
	});

	it('runs down no drip where the stroke goes down', () => {
		const down = points.map((point) => ({ ...point, nx: 1, ny: 0 }));
		const paint = countingPaint();
		drawDrips(paint, down, down.at(-1)?.at ?? 0, 96, Infinity);
		expect(paint.lines).toBe(0);
	});

	it('is the same at every run', () => {
		const [first, second] = [countingPaint(), countingPaint()];
		for (const paint of [first, second]) {
			drawInk(paint, points, 900, 96, Infinity);
			drawDrips(paint, points, 900, 96, Infinity);
		}
		expect(first.calls.length).toBeGreaterThan(0);
		expect(first.calls).toEqual(second.calls);
	});

	it('grows with the name as one drawing: for letters twice as large, the same ink twice as large', () => {
		// Early enough that every piece is whole: no shape too small to draw at one size alone.
		const time = 280;
		const ink = (letters: number): PaintCall[] => {
			const paint = countingPaint();
			const points = stroke(300, letters);
			drawInk(paint, points, time, letters, Infinity);
			drawDrips(paint, points, time, letters, Infinity);
			return paint.calls;
		};
		const small = ink(INK.letters);
		const drawn = new Set(small.map(({ name }) => name));
		expect(drawn).toEqual(
			new Set(['beginPath', 'arc', 'fill', 'lineWidth', 'moveTo', 'lineTo', 'stroke'])
		);
		// Every figure doubles, but the angles of a disc.
		const twice = small.map(({ name, figures }) => ({
			name,
			figures: figures.map((figure, index) =>
				typeof figure !== 'number' || (name === 'arc' && index > 2) ? figure : figure * 2
			)
		}));
		expect(ink(2 * INK.letters)).toEqual(twice);
	});

	it('blurs more for larger letters, as much as they grow', () => {
		expect(inkBlur(INK.letters)).toBe(INK.blur);
		expect(inkBlur(120)).toBeCloseTo((INK.blur * 120) / INK.letters);
		expect(inkStep(INK.letters)).toBe(INK.step);
	});
});
