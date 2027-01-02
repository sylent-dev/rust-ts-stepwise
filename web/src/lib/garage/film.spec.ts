import { describe, expect, it } from 'vitest';
import { SHUTTER } from './building.ts';
import { FILM, momentAt } from './film.ts';
import { blend } from './timeline.ts';

/** The moments of the film, sixty for a second, until this time. */
function framesUntil(seconds: number) {
	return Array.from({ length: seconds * 60 }, (_, frame) => momentAt({ time: frame / 60 }));
}

/** The largest change of a value from a frame to the next. */
function largestStep(values: readonly number[]): number {
	return Math.max(...values.slice(1).map((value, index) => Math.abs(value - (values[index] ?? 0))));
}

describe('the film', () => {
	it('starts on the garage closed, the robot behind it, its hood shut', () => {
		const { shutter, robot } = momentAt({ time: 0 });
		expect(shutter).toBe(0);
		expect(robot.z).toBeLessThan(-SHUTTER.rest);
		expect(robot.hood).toBe(0);
		expect(momentAt({ time: -1 })).toEqual(momentAt({ time: 0 }));
	});

	it('opens the shutter before the robot is under it, and shuts it once the robot is parked', () => {
		const [from, to] = [FILM.opens, FILM.shuts];
		expect(momentAt({ time: from[1] }).shutter).toBeGreaterThan(SHUTTER.rest);
		expect(momentAt({ time: to[0] }).robot.z).toBeCloseTo(0);
		expect(momentAt({ time: to[1] }).shutter).toBe(SHUTTER.rest);
	});

	it('ends on the robot parked, level, its hood open', () => {
		const { robot } = momentAt({ time: FILM.ends });
		expect(robot.z).toBeCloseTo(0);
		expect([robot.up, robot.lean]).toEqual([0, 0]);
		expect(robot.hood).toBeCloseTo(105);
		expect(robot.eyes.mood).toBe('open');
	});

	it('never jumps: the camera, the robot and the shutter go by small steps', () => {
		const frames = framesUntil(8);
		expect(largestStep(frames.map(({ shot }) => shot.zoom))).toBeLessThan(0.03);
		expect(largestStep(frames.map(({ shot }) => shot.turn))).toBeLessThan(0.4);
		expect(largestStep(frames.map(({ shot }) => shot.side))).toBeLessThan(1.5);
		expect(largestStep(frames.map(({ robot }) => robot.z))).toBeLessThan(1.5);
		expect(largestStep(frames.map(({ robot }) => robot.lean))).toBeLessThan(0.9);
		expect(largestStep(frames.map(({ shutter }) => shutter))).toBeLessThan(1.6);
	});

	it('brings the robot in at an even speed, then slows it down, without a jump between the two', () => {
		const [from, to] = FILM.drives;
		const ways = Array.from({ length: 200 }, (_, index) => {
			const at = (part: number) => momentAt({ time: blend(from, to, part / 200) }).robot.z;
			return at(index + 1) - at(index);
		});
		const fastest = Math.max(...ways);
		expect(ways[0]).toBeCloseTo(fastest, 5);
		for (const [index, way] of ways.entries()) {
			expect(way).toBeLessThanOrEqual((ways[index - 1] ?? way) + 1e-9);
			// It slows down little by little.
			expect((ways[index - 1] ?? way) - way).toBeLessThan(fastest / 20);
		}
	});

	it('leaves only the eyes alive at its end, which blink again and again', () => {
		const end = momentAt({ time: FILM.ends });
		const closed = new Set<number>();
		for (let time: number = FILM.ends; time < 60; time += 0.05) {
			const { shot, shutter, robot } = momentAt({ time });
			expect([shot, shutter, robot.z, robot.hood]).toEqual([
				end.shot,
				end.shutter,
				end.robot.z,
				end.robot.hood
			]);
			if (robot.eyes.closed > 0) closed.add(Math.floor(time / 16));
		}
		expect([...closed]).toEqual([0, 1, 2, 3]);
	});
});

describe('the robot once parked', () => {
	it('opens its eyes wide at an answer, for a second', () => {
		const moodAt = (answered: number) =>
			momentAt({ time: 20 + answered, answered }).robot.eyes.mood;
		expect([0, 1, 1.2].map(moodAt)).toEqual(['wide', 'wide', 'open']);
	});

	it('shuts its hood and looks at the class as it talks, then smiles for a while', () => {
		const talking = momentAt({ time: 30, talks: Infinity });
		expect(talking.robot.hood).toBe(0);
		expect(talking.shot.zoom).toBeGreaterThan(momentAt({ time: 30 }).shot.zoom);
		expect(momentAt({ time: 30, talks: 0 })).toEqual(momentAt({ time: 30 }));
		const moodAt = (smiles: number) => momentAt({ time: 40, talks: 9, smiles }).robot.eyes.mood;
		expect([0, 2, 3].map(moodAt)).toEqual(['happy', 'happy', 'open']);
	});
});
