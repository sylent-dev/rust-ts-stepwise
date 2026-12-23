// The shapes of the paint, on a row of cells of 64 units, whose strokes are 28 units wide.

import { describe, expect, it } from 'vitest';
import type { Color, Direction } from '#lib/core/core.ts';
import type { PaintPart } from './paint-motion.ts';
import { paintShapes } from './paint-shapes.ts';

/** The paint of a cell of the row. */
function cell(x: number, color: Color, ...passages: Direction[]): PaintPart {
	return { x, y: 0, color, middle: true, passages };
}

/** Where each shape starts and ends along the row, its middles left out, by its color. */
function reaches(parts: PaintPart[], over?: PaintPart[]) {
	return paintShapes(parts, over).map(({ color, outline }) => {
		const bands = [...outline.matchAll(/M(\d+) \d+h(\d+)/gu)].map(([, left, across]) => ({
			from: Number(left),
			to: Number(left) + Number(across)
		}));
		return {
			color,
			from: Math.min(...bands.map(({ from }) => from)),
			to: Math.max(...bands.map(({ to }) => to))
		};
	});
}

describe('the shapes of the paint', () => {
	it('draw a cell as a round middle and a band to the border toward each passage', () => {
		expect(paintShapes([cell(1, 'red', 'east')])).toEqual([
			{ color: 'red', outline: 'M82 32a14 14 0 0 1 28 0a14 14 0 0 1 -28 0zM96 18h32v28h-32z' }
		]);
		expect(paintShapes([{ ...cell(0, 'red', 'north'), middle: false }])).toEqual([
			{ color: 'red', outline: 'M18 0h28v32h-28z' }
		]);
	});

	it('are one for each color, so that nothing shows between two cells of a stroke', () => {
		const stroke = [cell(0, 'red', 'east'), cell(1, 'red', 'west', 'east'), cell(2, 'red', 'west')];
		expect(reaches(stroke)).toEqual([{ color: 'red', from: 32, to: 160 }]);
	});

	it('hold no more than the middles and the halves of a stroke of one color', () => {
		expect(paintShapes([cell(0, 'red', 'east'), cell(1, 'red', 'west')])).toEqual([
			{
				color: 'red',
				outline:
					'M18 32a14 14 0 0 1 28 0a14 14 0 0 1 -28 0zM32 18h32v28h-32z' +
					'M82 32a14 14 0 0 1 28 0a14 14 0 0 1 -28 0zM64 18h32v28h-32z'
			}
		]);
	});

	it('go on a little under the next color by an end narrower than the stroke', () => {
		const below: PaintPart = { ...cell(0, 'blue', 'north'), y: 1 };
		expect(paintShapes([cell(0, 'red', 'south'), below])).toEqual([
			{
				color: 'red',
				outline:
					'M18 32a14 14 0 0 1 28 0a14 14 0 0 1 -28 0zM18 32h28v32h-28z' +
					// Its end, 24 units wide instead of 28, 2 units past the border.
					'M20 32h24v34h-24z'
			},
			{
				color: 'blue',
				outline: 'M18 96a14 14 0 0 1 28 0a14 14 0 0 1 -28 0zM18 64h28v32h-28z'
			}
		]);
	});

	it('go on a little under the next color, which starts at the border', () => {
		expect(reaches([cell(0, 'red', 'east'), cell(1, 'blue', 'west')])).toEqual([
			{ color: 'red', from: 32, to: 66 },
			{ color: 'blue', from: 64, to: 96 }
		]);
	});

	it('go on a little under the paint drawn over them, whatever its color', () => {
		const over = [cell(0, 'blue', 'east'), cell(2, 'red', 'west')];
		expect(reaches([cell(1, 'red', 'west', 'east')], over)).toEqual([
			{ color: 'red', from: 62, to: 130 }
		]);
	});

	it('end at the border toward a cell that draws no half of the passage', () => {
		expect(reaches([cell(0, 'red', 'east'), cell(1, 'blue')])).toContainEqual({
			color: 'red',
			from: 32,
			to: 64
		});
	});
});
