import { describe, expect, it } from 'vitest';
import { Camera, type Shot } from './camera.ts';

const SHOT: Shot = { turn: 0, tilt: 0, zoom: 2, at: [0, 10, 0], far: 300, side: 0 };

describe('the camera', () => {
	it('puts the point that it looks at in the middle of its picture, from any side', () => {
		for (const turn of [-30, 0, 120]) {
			expect(new Camera({ ...SHOT, turn, tilt: 30 }, [200, 100]).project([0, 10, 0])).toEqual([
				200, 100
			]);
		}
	});

	it('shows what is on the right to the right, what is up higher, and what is near larger', () => {
		const camera = new Camera(SHOT, [200, 100]);
		const [right, high] = camera.project([5, 15, 0]);
		expect([right, high]).toEqual([210, 90]);
		expect(camera.project([5, 10, 100])[0]).toBeGreaterThan(right);
		expect(camera.project([5, 10, -100])[0]).toBeLessThan(right);
	});

	it('keeps in its picture what goes behind it', () => {
		const [x] = new Camera(SHOT, [200, 100]).project([5, 10, 1000]);
		expect(x).toBeGreaterThan(200);
		expect(Number.isFinite(x)).toBe(true);
	});

	it('sees a face that turns to it, not one that turns away', () => {
		const camera = new Camera({ ...SHOT, turn: -30, tilt: 30 }, [200, 100]);
		expect(camera.sees([0, 0, 1], [0, 10, 0])).toBe(true);
		expect(camera.sees([0, 0, -1], [0, 10, 0])).toBe(false);
		expect(camera.sees([0, 1, 0], [0, 10, 0])).toBe(true);
		// Going to its left shows what is on the right of the drawing.
		expect(camera.sees([1, 0, 0], [0, 10, 0])).toBe(true);
		expect(camera.sees([-1, 0, 0], [0, 10, 0])).toBe(false);
	});
});
