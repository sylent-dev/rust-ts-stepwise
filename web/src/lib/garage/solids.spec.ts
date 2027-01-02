import { describe, expect, it } from 'vitest';
import {
	agreement,
	between,
	endsOf,
	facesOf,
	outlinePoints,
	type Point,
	type Solid
} from './solids.ts';

/** A box whose middle is on the ground, its corners hardly rounded. */
const BOX: Solid = {
	axis: 'y',
	from: 0,
	to: 10,
	outline: { size: [20, 30], middle: [0, 0], radius: 1 },
	color: '#ffffff'
};

describe('an outline', () => {
	it('holds in its size, around its middle', () => {
		const points = outlinePoints({ size: [20, 30], middle: [5, -2], radius: 4 });
		const [across, along] = [points.map(([x]) => x), points.map(([, y]) => y)];
		expect([Math.min(...across), Math.max(...across)]).toEqual([-5, 15]);
		expect([Math.min(...along), Math.max(...along)]).toEqual([-17, 13]);
	});
});

describe('a solid', () => {
	it.each([
		['x', 0],
		['y', 1],
		['z', 2]
	] as const)('goes from its start to its end along %s', (axis, place) => {
		const [end, start] = endsOf({ ...BOX, axis });
		expect(new Set(end.map((point) => point[place]))).toEqual(new Set([10]));
		expect(new Set(start.map((point) => point[place]))).toEqual(new Set([0]));
	});

	it('has each of its faces turned to its outside, moved or not', () => {
		const aside: Point = [40, 0, -12];
		const faces = facesOf(BOX, ([x, y, z]) => [x + aside[0], y + aside[1], z + aside[2]]);
		const middle: Point = [aside[0], 5, aside[2]];
		expect(faces).toHaveLength(2 + outlinePoints(BOX.outline).length);
		for (const { normal, center } of faces) {
			expect(Math.hypot(...normal)).toBeCloseTo(1);
			expect(agreement(normal, between(middle, center))).toBeGreaterThan(0);
		}
		expect(faces[0]?.normal[1]).toBeCloseTo(1);
		expect(faces[1]?.normal[1]).toBeCloseTo(-1);
	});
});
