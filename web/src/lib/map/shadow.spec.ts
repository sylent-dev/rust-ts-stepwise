import { describe, expect, it } from 'vitest';
import { carryAt, IN_BAY } from './carry-motion.ts';
import { heldShadow, standingShadow } from './shadow.ts';
import { worldOf } from './test-support.ts';

describe('standingShadow', () => {
	it('lies close to what stands on the floor', () => {
		expect(standingShadow()).toEqual({ offset: 2.5, opacity: 0.22 });
	});

	it('leaves the floor without a jump, moves away as the robot rises, and grows lighter', () => {
		expect(standingShadow(0)).toEqual(standingShadow());
		expect(standingShadow(0.5).offset).toBe(6);
		expect(standingShadow(1).offset).toBe(9.5);
		expect(standingShadow(1).opacity).toBeCloseTo(0.154);
	});
});

describe('heldShadow', () => {
	it('is the one of an item on the floor where the pincer takes it or sets it down', () => {
		expect(heldShadow(1)).toEqual(standingShadow());
	});

	it('is none in the bay, and never on the side of the sun', () => {
		expect(heldShadow(IN_BAY).offset).toBe(0);
		const before = worldOf(['o.']);
		const carrying = worldOf(['o.'], { ...before.robot, carrying: true });
		for (const action of ['picked-up', 'dropped', 'item-already-here'] as const) {
			for (let t = 0; t <= 1; t += 0.01) {
				const { held } = carryAt(carrying, { action, after: before }, t);
				if (held) expect(heldShadow(held.size).offset).toBeGreaterThanOrEqual(0);
			}
		}
	});
});
