// The marks of the cells to paint, on a row of cells whose program paints them.

import { describe, expect, it } from 'vitest';
import { Sandbox, type Goals } from '#lib/core/core.ts';
import { corridor, loadTestCore, sandboxOf } from '#lib/core/test-support.ts';
import { goalMarks } from './goal-marks.ts';
import { FADE_FROM, fadeOut } from './paint-motion.ts';

loadTestCore();

/** Two cells to paint in red, along one stroke: the robot starts on the first, facing the second. */
const TO_PAINT: Goals['paints'] = [
	{ at: { x: 0, y: 0 }, color: 'red', passages: ['east'] },
	{ at: { x: 1, y: 0 }, color: 'red', passages: ['west'] }
];

/** The world before and after `start_painting(color)` on the first cell. */
function painting(color: string) {
	using run = new Sandbox(sandboxOf(corridor('...'))).start(`start_painting(${color})\n`);
	const before = run.world();
	run.step();
	return { before, after: run.world() };
}

describe('the marks of the cells to paint', () => {
	it('are whole before the program runs', () => {
		const { before } = painting('red');
		expect(goalMarks(TO_PAINT, before)).toEqual([
			{ x: 0, y: 0, color: 'red', passages: ['east'], remaining: 1 },
			{ x: 1, y: 0, color: 'red', passages: ['west'], remaining: 1 }
		]);
	});

	it('leave a cell painted with the right color, and stay on one painted with another', () => {
		const marked = (color: string) => goalMarks(TO_PAINT, painting(color).after).map(({ x }) => x);
		expect(marked('red')).toEqual([1]);
		expect(marked('blue')).toEqual([0, 1]);
	});

	it('fade at the end of the step that paints their cell, the others staying whole', () => {
		const { before, after } = painting('red');
		const late = (FADE_FROM + 1) / 2;
		const remainingAt = (progress: number) =>
			goalMarks(TO_PAINT, before, { action: 'started-painting', after }, progress).map(
				({ remaining }) => remaining
			);
		expect(remainingAt(0)).toEqual([1, 1]);
		expect(remainingAt(late)).toEqual([fadeOut(late), 1]);
		expect(remainingAt(1)).toEqual([0, 1]);
	});
});
