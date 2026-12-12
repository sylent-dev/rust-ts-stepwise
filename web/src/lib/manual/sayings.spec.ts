import { describe, expect, it } from 'vitest';
import { firstSaying, nextSaying, SAYINGS } from './sayings.ts';

describe('the sentence of a visit', () => {
	it('gives each sentence an equal share of the chances', () => {
		const drawn = SAYINGS.map((_, index) => firstSaying((index + 0.5) / SAYINGS.length));
		expect(drawn).toStrictEqual([...SAYINGS]);
		expect(firstSaying(0)).toBe(SAYINGS[0]);
		expect(firstSaying(0.999_999)).toBe(SAYINGS.at(-1));
	});

	it('is a sentence for a chance out of its bounds', () => {
		expect(firstSaying(1)).toBe(SAYINGS[0]);
		expect(firstSaying(-0.5)).toBe(SAYINGS[0]);
	});
});

describe('the sentence after a click', () => {
	it('goes through every sentence before one comes back, never the same twice in a row', () => {
		let saying = firstSaying(0.4);
		const said = [saying];
		for (let click = 1; click < SAYINGS.length; click += 1) {
			const next = nextSaying(saying);
			expect(next).not.toBe(saying);
			said.push(next);
			saying = next;
		}
		expect(new Set(said)).toStrictEqual(new Set(SAYINGS));
		expect(nextSaying(saying)).toBe(said[0]);
	});
});
