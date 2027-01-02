// The lists of numbers of robot-solid.json have as many as the film reads, which their types don't
// say: a missing one would be read as 0.
import { describe, expect, it } from 'vitest';
import { robotSolid } from '#lib/elements.ts';

const { parts, engine, eyes, wheelPlaces, hinge } = robotSolid;

describe('the robot in volume', () => {
	it.each(Object.entries({ ...parts, block: engine.block, cylinder: engine.cylinder }))(
		'has its %s whole',
		(_name, { axis, from, to, outline, color }) => {
			expect(['x', 'y', 'z']).toContain(axis);
			expect(to).toBeGreaterThan(from);
			expect(outline.size).toHaveLength(2);
			expect(outline.middle).toHaveLength(2);
			// A corner rounder than half of the side would turn inside out.
			expect(2 * outline.radius).toBeLessThanOrEqual(Math.min(...outline.size));
			expect(color).toMatch(/^#[0-9a-f]{6}$/u);
		}
	);

	it('has each of its places in three numbers, and its pairs in two', () => {
		for (const place of [...wheelPlaces, ...engine.cylinderPlaces]) expect(place).toHaveLength(3);
		const { middle, size, glint, open, wide, happy } = eyes;
		const pairs = [hinge, middle, size, glint.place, glint.size, open.pupil, wide.pupil];
		for (const pair of [...pairs, happy.size, happy.arc]) expect(pair).toHaveLength(2);
	});
});
