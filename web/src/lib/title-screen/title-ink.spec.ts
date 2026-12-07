import { describe, expect, it } from 'vitest';
import { drawDrips, drawInk, INK, inkLeft, type InkPaint, type InkPoint } from './title-ink.ts';

/** A canvas that writes down each call made to it, and counts the discs and the lines drawn. */
function countingPaint(): InkPaint & { calls: string[]; discs: number; lines: number } {
	const calls: string[] = [];
	const call = (name: string) => () => {
		calls.push(name);
	};
	return {
		calls,
		get discs() {
			return calls.filter((name) => name === 'arc').length;
		},
		get lines() {
			return calls.filter((name) => name === 'lineTo').length;
		},
		lineWidth: 1,
		beginPath: call('beginPath'),
		arc: call('arc'),
		fill: call('fill'),
		moveTo: call('moveTo'),
		lineTo: call('lineTo'),
		stroke: call('stroke')
	};
}

/** The points of a stroke across the screen, the robot passing one every 4 milliseconds. */
function stroke(count: number): InkPoint[] {
	return Array.from({ length: count }, (_, index) => ({
		x: index * INK.step,
		y: 300,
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
		drawInk(paint, points, until, 77, until);
		drawDrips(paint, points, until, 77, until);
		expect(paint.discs + paint.lines).toBe(0);
	});

	it('draws a stroke, drops beside it and drips under it while it lasts', () => {
		// Every piece lasts half of its longest time at least.
		const fresh = stroke(150);
		const time = fresh.at(-1)?.at ?? 0;
		expect(time).toBeLessThan(INK.lasts / 2);
		const paint = countingPaint();
		drawInk(paint, fresh, time, 77, Infinity);
		expect(paint.discs).toBeGreaterThanOrEqual(fresh.length / 3);
		drawDrips(paint, fresh, time, 77, Infinity);
		expect(paint.lines).toBeGreaterThan(0);
	});

	it('runs down no drip where the stroke goes down', () => {
		const down = points.map((point) => ({ ...point, nx: 1, ny: 0 }));
		const paint = countingPaint();
		drawDrips(paint, down, down.at(-1)?.at ?? 0, 77, Infinity);
		expect(paint.lines).toBe(0);
	});

	it('is the same at every run', () => {
		const [first, second] = [countingPaint(), countingPaint()];
		drawInk(first, points, 900, 77, Infinity);
		drawInk(second, points, 900, 77, Infinity);
		expect(first.discs).toBe(second.discs);
	});
});
