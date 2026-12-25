import { describe, expect, it } from 'vitest';
import { FIRST_PLACE, movedPlace, photoBox, type PhotoPlace } from './photo-place.ts';

const FRAME = { width: 100, height: 200 };

/** Twice as wide as the frame shows, once as high as it. */
const WIDE = { width: 400, height: 400 };

const MIDDLE: PhotoPlace = { zoom: 1, x: 0.5, y: 0.5 };

describe('the photo around its frame', () => {
	it('just fills it, its proportions kept, whichever side stands out', () => {
		expect(photoBox(WIDE, FRAME, MIDDLE)).toEqual({ left: -50, top: 0, width: 200, height: 200 });
		const tall = { width: 10, height: 40 };
		expect(photoBox(tall, FRAME, MIDDLE)).toEqual({ left: 0, top: -100, width: 100, height: 400 });
	});

	it('is enlarged around the same part of what stands out', () => {
		const box = photoBox(WIDE, FRAME, { zoom: 3, x: 0.5, y: 0.25 });
		expect(box).toEqual({ left: -250, top: -100, width: 600, height: 600 });
	});

	it('stands a little up at first, where the face of a portrait is', () => {
		const { top, height } = photoBox({ width: 10, height: 40 }, FRAME, FIRST_PLACE);
		expect(-top).toBeLessThan((height - FRAME.height) / 2);
	});
});

describe('a photo that follows a pointer or a key', () => {
	it('moves by the same distance', () => {
		const place = { zoom: 2, x: 0.5, y: 0.5 };
		const before = photoBox(WIDE, FRAME, place);
		const after = photoBox(WIDE, FRAME, movedPlace(WIDE, FRAME, place, { x: 12, y: -30 }));
		expect(after.left - before.left).toBeCloseTo(12);
		expect(after.top - before.top).toBeCloseTo(-30);
		expect(after.width).toBe(before.width);
	});

	it('stops at its sides, where the frame would show', () => {
		const far = movedPlace(WIDE, FRAME, MIDDLE, { x: 1000, y: 0 });
		expect(photoBox(WIDE, FRAME, far).left).toBeCloseTo(0);
		const back = movedPlace(WIDE, FRAME, MIDDLE, { x: -1000, y: 0 });
		expect(photoBox(WIDE, FRAME, back).left).toBe(-100);
	});

	it('stays where it is along a side that does not stand out', () => {
		expect(movedPlace(WIDE, FRAME, MIDDLE, { x: 0, y: 50 })).toEqual(MIDDLE);
	});
});
