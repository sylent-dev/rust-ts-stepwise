import { describe, expect, it } from 'vitest';
import { SCENE } from './title-scene.ts';
import { lettersPassed, timeDone, titleWay, wayDone, wayPoint } from './title-way.ts';

const SPEED = SCENE.speed;

describe('the way of the robot', () => {
	// A screen of 1280 × 720, the head at 440 × 320, the name ending at 820, a robot of 140.
	const way = titleWay({ x: 440, y: 320 }, 820, 720, 140);

	it('comes in from the left of the screen, at the height of the head, going right', () => {
		const start = wayPoint(way, 0);
		expect(start.x).toBeLessThan(-70);
		expect(start.y).toBe(320);
		expect(start.angle).toBe(0);
	});

	it('goes past the end of the name, then turns down, back along the bottom, and up', () => {
		const ends = (part: number) =>
			wayPoint(
				way,
				way.parts.slice(0, part + 1).reduce((sum, { length }) => sum + length, 0)
			);
		expect(ends(0)).toMatchObject({ x: 860, y: 320 });
		// The half-turn keeps half of the robot inside the screen at the bottom.
		expect(ends(1).x).toBeCloseTo(860);
		expect(ends(1).y).toBeCloseTo(650);
		expect(ends(1).angle).toBeCloseTo(Math.PI);
		expect(ends(2)).toMatchObject({ x: 550, y: 650 });
		expect(ends(3).x).toBeCloseTo(440);
		expect(ends(3).y).toBeCloseTo(540);
	});

	it('ends on the place of the head, going up, so that the robot faces up', () => {
		const end = wayPoint(way, way.length);
		expect(end.x).toBeCloseTo(440);
		expect(end.y).toBeCloseTo(320);
		expect(Math.sin(end.angle)).toBeCloseTo(-1);
	});

	it('keeps a distance past its ends on the way', () => {
		expect(wayPoint(way, -50)).toEqual(wayPoint(way, 0));
		expect(wayPoint(way, way.length + 50)).toEqual(wayPoint(way, way.length));
	});

	it('moves without a jump from a part to the next', () => {
		for (let distance = 1; distance <= way.length; distance += 1) {
			const before = wayPoint(way, distance - 1);
			const after = wayPoint(way, distance);
			expect(Math.hypot(after.x - before.x, after.y - before.y)).toBeLessThan(1.01);
		}
	});

	it('grows with the robot', () => {
		const large = titleWay({ x: 440, y: 320 }, 820, 1080, 280);
		expect(wayPoint(large, 0).x).toBe(2 * wayPoint(way, 0).x);
	});

	it('never goes below the place of the head on its last turn, in a screen too low', () => {
		const low = titleWay({ x: 440, y: 320 }, 820, 400, 140);
		for (let distance = 0; distance <= low.length; distance += 5) {
			expect(wayPoint(low, distance).y).toBeGreaterThanOrEqual(320 - 1e-9);
		}
	});
});

describe('the letters that the robot has passed', () => {
	const way = titleWay({ x: 440, y: 320 }, 820, 720, 140);
	const middles = [520, 580, 640, 700, 760, 800];

	it('are those whose middle it has passed, along the name', () => {
		expect(lettersPassed(middles, way, 0)).toBe(0);
		const across = way.parts[0]?.length ?? 0;
		// At 650 pixels from the left edge of the screen.
		expect(lettersPassed(middles, way, 650 + 120)).toBe(3);
		expect(lettersPassed(middles, way, across)).toBe(middles.length);
	});

	it('are all of them once it has left the name, at any frame, however late', () => {
		const across = way.parts[0]?.length ?? 0;
		for (const distance of [across, across + 1, (across + way.length) / 2, way.length]) {
			expect(lettersPassed(middles, way, distance)).toBe(middles.length);
		}
	});

	it('are all of them in a wide screen, whose way crosses the name past half its length', () => {
		const wide = titleWay({ x: 1100, y: 320 }, 1900, 720, 140);
		const far = [1180, 1300, 1500, 1700, 1880];
		const across = wide.parts[0]?.length ?? 0;
		expect(across).toBeGreaterThan(wide.length / 2);
		expect(lettersPassed(far, wide, across)).toBe(far.length);
	});
});

describe('the speed of the robot', () => {
	it('goes from the start to the end of the way, and never back', () => {
		expect(wayDone(SPEED, 0)).toBeCloseTo(0);
		expect(wayDone(SPEED, 1)).toBeCloseTo(1);
		let last = 0;
		for (let time = 0; time <= 1; time += 0.01) {
			const done = wayDone(SPEED, time);
			expect(done).toBeGreaterThanOrEqual(last);
			last = done;
		}
	});

	it('starts slowly: a quarter of the time for 6 % of the way', () => {
		expect(wayDone(SPEED, 0.25)).toBeCloseTo(0.06, 2);
	});

	it('gives back the time at which a share of the way is done', () => {
		for (const time of [0.1, 0.3, 0.5, 0.8, 0.95]) {
			expect(timeDone(SPEED, wayDone(SPEED, time))).toBeCloseTo(time, 5);
		}
	});

	it('keeps a time out of the scene on the way', () => {
		expect(wayDone(SPEED, -1)).toBeCloseTo(0);
		expect(wayDone(SPEED, 2)).toBeCloseTo(1);
	});
});
