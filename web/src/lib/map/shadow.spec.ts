import { describe, expect, it } from 'vitest';
import { shadowOf } from './shadow.ts';

describe('shadowOf', () => {
	it('lies close to what stands on the floor', () => {
		expect(shadowOf()).toEqual({ reach: 2.5, opacity: 0.22 });
	});

	it('leaves the floor without a jump, moves away as the robot rises, and grows lighter', () => {
		expect(shadowOf(0)).toEqual(shadowOf());
		expect(shadowOf(0.5).reach).toBe(6);
		expect(shadowOf(1).reach).toBe(9.5);
		expect(shadowOf(1).opacity).toBeCloseTo(0.154);
	});
});
