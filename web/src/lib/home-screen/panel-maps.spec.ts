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

	it('show the first map to show, as the level is chosen, its robot waiting on the level to play', () => {
		expect(
			mapsChoice({
				level: 12,
				state: 'open',
				kept: level({}),
				passed: new Set([1]),
				count: 3,
				picked: undefined
			})
		).toStrictEqual({
			shown: 2,
			drawn: 2,
			drawnBy: undefined,
			waits: true
		});
	});

	it('show the map that a tile chose, with the still drawing of its code on a level done', () => {
		expect(
			mapsChoice({
				level: 12,
				state: 'done',
				kept,
				passed: new Set([1, 2]),
				count: 2,
				picked: { level: 12, map: 2 }
			})
		).toStrictEqual({
			shown: 2,
			drawn: 2,
			drawnBy: 'forward()\n',
			waits: false
		});
	});

	it('leave aside a map that a tile chose on another level', () => {
		expect(
			mapsChoice({
				level: 13,
				state: 'open',
				kept: level({}),
				passed: new Set(),
				count: 2,
				picked: { level: 12, map: 3 }
			})
		).toStrictEqual({
			shown: 1,
			drawn: 1,
			drawnBy: undefined,
			waits: true
		});
	});

	it('draw the first map of a level locked, still, without a tile shown', () => {
		expect(
			mapsChoice({
				level: 12,
				state: 'locked',
				kept: level({}),
				passed: new Set(),
				count: 3,
				picked: { level: 12, map: 3 }
			})
		).toStrictEqual({
			shown: undefined,
			drawn: 1,
			drawnBy: undefined,
			waits: false
		});
	});
});
