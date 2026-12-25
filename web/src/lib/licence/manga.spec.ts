// The photo drawn as a manga: what each part of a small drawing becomes. How a face looks was tuned
// by eye, with the owner.

import { describe, expect, it } from 'vitest';
import { mangaInk } from './manga.ts';

type Color = readonly [number, number, number];

const SIDE = 60;

/** A square photo, the color of each of its points given by its place. */
function photoOf(colorAt: (x: number, y: number) => Color) {
	const data = new Uint8ClampedArray(4 * SIDE * SIDE);
	for (let y = 0; y < SIDE; y += 1) {
		for (let x = 0; x < SIDE; x += 1) data.set([...colorAt(x, y), 255], 4 * (y * SIDE + x));
	}
	return { width: SIDE, height: SIDE, data };
}

/** The gray of a light, from 0 to 255. */
function gray(light: number): Color {
	return [light, light, light];
}

/** A photo in three bands from the top: black, `middle`, white. */
function bands(middle: Color) {
	return photoOf((_, y) => (y < 20 ? gray(0) : y < 40 ? middle : gray(255)));
}

/** The ink of the points of a few rows, but near the sides. */
function rows(ink: Uint8ClampedArray, from: number, to: number): number[] {
	return [...ink.subarray(from * SIDE, to * SIDE)];
}

describe('a photo drawn as a manga', () => {
	it('is ink where it is the darkest, and paper where it is the lightest', () => {
		const ink = mangaInk(bands(gray(90)));
		expect(ink).toHaveLength(SIDE * SIDE);
		expect(new Set(rows(ink, 0, 14))).toEqual(new Set([255]));
		expect(new Set(rows(ink, 46, 60))).toEqual(new Set([0]));
	});

	it('is a screen of dots between them, with more ink where it is darker', () => {
		const [light, dark] = [130, 60].map((middle) => {
			const dots = rows(mangaInk(bands(gray(middle))), 27, 33);
			expect(Math.min(...dots)).toBeLessThan(40);
			expect(Math.max(...dots)).toBeGreaterThan(215);
			return dots.reduce((sum, ink) => sum + ink, 0);
		});
		expect(dark).toBeGreaterThan(light ?? Infinity);
	});

	it('reads the light of a color, whatever the color', () => {
		// Blue gives little light, and green much.
		const blue = mangaInk(bands([0, 0, 200]));
		const green = mangaInk(bands([0, 200, 0]));
		const inkOf = (ink: Uint8ClampedArray) => rows(ink, 27, 33).reduce((sum, one) => sum + one, 0);
		expect(inkOf(blue)).toBeGreaterThan(inkOf(green));
	});

	// A line a third darker than what is around it, on a dark skin as on a light one: ink all along,
	// where the area alone has dots, and the paper between them.
	it.each([
		['light', 210],
		['dark', 100]
	])('draws a thin line on a %s area', (_, around) => {
		const areaWith = (line: number) =>
			photoOf((x, y) => {
				if (y < 10) return gray(0);
				if (y >= 50) return gray(255);
				return gray(x >= 29 && x < 32 ? line : around);
			});
		const leastInk = (photo: ReturnType<typeof photoOf>) => {
			const ink = mangaInk(photo);
			return Math.min(...Array.from({ length: 20 }, (_row, y) => ink[(20 + y) * SIDE + 30] ?? 0));
		};
		expect(leastInk(areaWith(around))).toBeLessThan(40);
		expect(leastInk(areaWith((around * 2) / 3))).toBeGreaterThan(200);
	});
});
