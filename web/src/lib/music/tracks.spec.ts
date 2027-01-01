import { describe, expect, it } from 'vitest';
import { ENGINES_IDLING, NEON_WORKSHOP, screenTrack } from './tracks.ts';

describe('the tracks', () => {
	it('last 64 bars each, at their tempo', () => {
		expect(NEON_WORKSHOP.turn).toBeCloseTo(130.16949, 5);
		expect(ENGINES_IDLING.turn).toBe(128);
	});

	it('are files of their own', () => {
		expect(NEON_WORKSHOP.file).toMatch(/neon-workshop.*\.mp3$/);
		expect(ENGINES_IDLING.file).toMatch(/engines-idling.*\.mp3$/);
	});
});

describe('the track of a screen', () => {
	it('is Neon workshop on the title screen, on the home screen and on the page of the journal', () => {
		expect(screenTrack('/')).toBe(NEON_WORKSHOP);
		expect(screenTrack('/levels')).toBe(NEON_WORKSHOP);
		expect(screenTrack('/journal')).toBe(NEON_WORKSHOP);
	});

	it('is Engines idling on the screen of a level and in the sandbox', () => {
		expect(screenTrack('/levels/[number]')).toBe(ENGINES_IDLING);
		expect(screenTrack('/sandbox')).toBe(ENGINES_IDLING);
	});

	it('is none for the manual in its own tab, for the numbers of a class, nor for an address that leads nowhere', () => {
		expect(screenTrack('/manual/[[section]]')).toBeUndefined();
		expect(screenTrack('/journal/class')).toBeUndefined();
		expect(screenTrack(null)).toBeUndefined();
	});
});
