import { describe, expect, it } from 'vitest';
import { DOOR, SHUTTER, slatsFrom } from './building.ts';
import { edgesOf, type Point } from './solids.ts';
import { outlineAround, rayShare, sunShades } from './sun.ts';

/** The area that a shape of the ground turns around: below 0 when it turns the other way. */
function areaOf(points: readonly Point[]): number {
	return edgesOf(points).reduce((sum, [a, b]) => sum + (a[0] * b[2] - b[0] * a[2]) / 2, 0);
}

/** What the sun leaves dark for a ray: the area of the shapes, those that open it taken away. */
function darkOf(shapes: readonly (readonly Point[])[]): number {
	return shapes.reduce((sum, points) => sum + areaOf(points), 0);
}

describe('the outline of points', () => {
	it('goes around them, whatever their order, and leaves out those inside', () => {
		const corners: Point[] = [
			[10, 0, 10],
			[0, 0, 0],
			[4, 0, 5],
			[0, 0, 10],
			[10, 0, 0]
		];
		const outline = outlineAround(corners);
		expect(outline).toHaveLength(4);
		expect(outline).not.toContainEqual([4, 0, 5]);
		expect(areaOf(outline)).toBe(100);
		expect(areaOf(outlineAround([...corners].reverse()))).toBe(100);
	});
});

describe('the shades of the sun', () => {
	it('leave more light as the shutter goes up, and some between its slats once it is down', () => {
		const darkAt = (low: number) => darkOf(sunShades([], low)[0] ?? []);
		expect(darkAt(0)).toBeGreaterThan(darkAt(SHUTTER.rest));
		expect(darkAt(SHUTTER.rest)).toBeGreaterThan(darkAt(DOOR.top));
		const wall = sunShades([], 0)[0]?.[0] ?? [];
		expect(darkAt(0)).toBeLessThan(areaOf(wall));
	});

	it('leave the floor as dark as asked, all of them together', () => {
		const rays = sunShades([], 0).length;
		expect((1 - rayShare(0.13)) ** rays).toBeCloseTo(0.87);
	});
});

describe('the shutter', () => {
	it('has no slat under where it stops, nor over its door', () => {
		const slats = slatsFrom(SHUTTER.rest);
		expect(slats[0]).toBe(SHUTTER.rest);
		expect(Math.max(...slats)).toBeLessThan(DOOR.top);
		expect(slatsFrom(DOOR.top)).toEqual([]);
	});
});
