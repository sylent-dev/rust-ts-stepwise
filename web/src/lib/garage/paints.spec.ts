import { describe, expect, it } from 'vitest';
import { inLight } from './paints.ts';

describe('a color in the light', () => {
	it('has three tones, its own in full light, darker and darker away from it', () => {
		const tones = [1, 0.3, 0.2, -1].map((light) => inLight('#ffffff', light, '#000000'));
		expect(tones).toEqual(['#ffffff', '#e0e0e0', '#e0e0e0', '#bdbdbd']);
	});

	it('refuses what is no color of six figures, which a canvas would ignore', () => {
		expect(() => inLight('#fff', 0, '#000000')).toThrow('#fff');
	});
});
