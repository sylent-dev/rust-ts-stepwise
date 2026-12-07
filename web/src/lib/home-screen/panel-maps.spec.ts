import { describe, expect, it } from 'vitest';
import { level } from '#lib/progress/test-support.ts';
import { drawnBy, firstShown } from './panel-maps.ts';

describe('the map shown first', () => {
	it('is the first map not passed of the level to play', () => {
		expect(firstShown('open', new Set(), 3)).toBe(1);
		expect(firstShown('open', new Set([1]), 3)).toBe(2);
		expect(firstShown('open', new Set([1, 3]), 3)).toBe(2);
	});

	it('is the first map of a level to play whose maps have all passed, not yet with one code', () => {
		expect(firstShown('open', new Set([1, 2, 3]), 3)).toBe(1);
	});

	it('is the first map of a level done or locked', () => {
		expect(firstShown('done', new Set([1, 2, 3]), 3)).toBe(1);
		expect(firstShown('locked', new Set(), 3)).toBe(1);
	});
});

describe('the code whose drawing the scene shows', () => {
	it('is the one that passed the map shown, on a level done', () => {
		const kept = level({ 1: 'forward()\n', 2: 'turn_left()\n' }, true);
		expect(drawnBy('done', kept, 1)).toBe('forward()\n');
		expect(drawnBy('done', kept, 2)).toBe('turn_left()\n');
	});

	it('is none on a map of a level done that no code has passed', () => {
		expect(drawnBy('done', level({ 1: 'forward()\n' }, true), 2)).toBeUndefined();
	});

	it('is none on a level not done, a map passed included: the scene shows its start', () => {
		const kept = level({ 1: 'forward()\n' });
		expect(drawnBy('open', kept, 1)).toBeUndefined();
		expect(drawnBy('locked', kept, 1)).toBeUndefined();
	});
});
