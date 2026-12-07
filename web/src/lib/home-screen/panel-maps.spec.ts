import { describe, expect, it } from 'vitest';
import { level } from '#lib/progress/test-support.ts';
import { drawnBy, firstShown, mapsChoice } from './panel-maps.ts';

describe('the map shown first', () => {
	it('is the first map not passed of the level to play', () => {
		expect(firstShown('open', new Set(), 3)).toBe(1);
		expect(firstShown('open', new Set([1]), 3)).toBe(2);
		expect(firstShown('open', new Set([1, 3]), 3)).toBe(2);
	});

	it('is the first map once none is left to pass, as after a later version removes one', () => {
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

describe('the maps that the panel shows', () => {
	const kept = level({ 1: 'forward()\n', 2: 'forward()\n' }, true);

	it('show the first map to show, as the level is chosen', () => {
		expect(mapsChoice(12, 'open', level({}), new Set([1]), 3, undefined)).toStrictEqual({
			shown: 2,
			drawn: 2,
			drawnBy: undefined
		});
	});

	it('show the map that a tile chose, with the drawing of its code on a level done', () => {
		expect(mapsChoice(12, 'done', kept, new Set([1, 2]), 2, { level: 12, map: 2 })).toStrictEqual({
			shown: 2,
			drawn: 2,
			drawnBy: 'forward()\n'
		});
	});

	it('leave aside a map that a tile chose on another level', () => {
		expect(mapsChoice(13, 'open', level({}), new Set(), 2, { level: 12, map: 3 })).toStrictEqual({
			shown: 1,
			drawn: 1,
			drawnBy: undefined
		});
	});

	it('draw the first map of a level locked, without a tile shown', () => {
		expect(mapsChoice(12, 'locked', level({}), new Set(), 3, { level: 12, map: 3 })).toStrictEqual({
			shown: undefined,
			drawn: 1,
			drawnBy: undefined
		});
	});
});
