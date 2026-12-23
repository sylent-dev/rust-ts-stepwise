// The strokes to paint, on a row of cells whose program paints them.

import { describe, expect, it } from 'vitest';
import { Sandbox, type PaintGoal } from '#lib/core/core.ts';
import { corridor, loadTestCore, sandboxOf } from '#lib/core/test-support.ts';
import { goalStrokes } from './goal-strokes.ts';

loadTestCore();

/** Two cells to paint in red, along one stroke: the robot starts on the first, facing the second. */
const TO_PAINT: PaintGoal[] = [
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

describe('the strokes to paint', () => {
	it('all show before the program runs, none of them met', () => {
		const { before } = painting('red');
		expect(goalStrokes(TO_PAINT, before)).toEqual([
			{ x: 0, y: 0, color: 'red', middle: true, passages: ['east'], met: false },
			{ x: 1, y: 0, color: 'red', middle: true, passages: ['west'], met: false }
		]);
	});

	it('leave a cell painted with the right color, and stay on one painted with another', () => {
		const shown = (color: string) => goalStrokes(TO_PAINT, painting(color).after).map(({ x }) => x);
		expect(shown('red')).toEqual([1]);
		expect(shown('blue')).toEqual([0, 1]);
	});

	it('are met by the step that paints their cell with the right color', () => {
		const metBy = (color: string) => {
			const { before, after } = painting(color);
			return goalStrokes(TO_PAINT, before, after).map(({ met }) => met);
		};
		expect(metBy('red')).toEqual([true, false]);
		expect(metBy('blue')).toEqual([false, false]);
	});
});
