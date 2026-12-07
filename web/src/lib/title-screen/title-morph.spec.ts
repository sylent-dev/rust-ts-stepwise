import { describe, expect, it } from 'vitest';
import { robotDrawing, robotToLogoDrawing } from '#lib/elements.ts';
import {
	drawingBox,
	morphFrame,
	morphPlace,
	namedFigures,
	ROBOT_PARTS,
	robotFigures
} from './title-morph.ts';

const start = robotFigures(robotDrawing);
const end = namedFigures(robotToLogoDrawing);

describe('the robot that becomes the head', () => {
	it('reads every part of robot.svg, in its order', () => {
		expect([...start.keys()]).toEqual(ROBOT_PARTS);
		expect(start.get('body')?.get('width')).toBe(32);
	});

	it('finds each part of the robot in the drawing of the head, by its name', () => {
		for (const part of ROBOT_PARTS) expect(end.has(part), part).toBe(true);
	});

	it('reads a robot of another number of shapes as no part at all', () => {
		expect(robotFigures('<svg><rect x="1"/></svg>').size).toBe(0);
	});

	it('starts as the robot, at its size, without its face', () => {
		const frame = morphFrame(start, end, 1.2, 0);
		for (const [part, figures] of start) {
			for (const [name, value] of figures) {
				expect(frame.parts.get(part)?.get(name), `${part} ${name}`).toBe(value);
			}
		}
		expect(frame.face).toBe(0);
		expect(frame.mouth).toBe(1);
		expect(frame.scale).toBe(1.2);
	});

	it('ends as the head, at its own size, its face drawn', () => {
		const frame = morphFrame(start, end, 1.2, 1);
		for (const [part, figures] of end) {
			if (!start.has(part)) continue;
			for (const [name, value] of figures) {
				expect(frame.parts.get(part)?.get(name), `${part} ${name}`).toBe(value);
			}
		}
		expect(frame.face).toBe(1);
		expect(frame.mouth).toBe(0);
		expect(frame.scale).toBe(1);
	});

	it('fades the tracks and the bay out, which robot.svg draws opaque', () => {
		expect(morphFrame(start, end, 1, 0).parts.get('bay')?.get('opacity')).toBe(1);
		expect(morphFrame(start, end, 1, 0.5).parts.get('bay')?.get('opacity')).toBe(0.5);
	});

	it('brings the face in from 45 % of the way, and draws the mouth from half of it', () => {
		expect(morphFrame(start, end, 1, 0.45).face).toBe(0);
		expect(morphFrame(start, end, 1, 0.5).mouth).toBe(1);
		expect(morphFrame(start, end, 1, 0.75).mouth).toBeCloseTo(0.5);
	});
});

describe('where the robot parks', () => {
	const robot = drawingBox(robotDrawing);
	const morph = drawingBox(robotToLogoDrawing);

	it('reads the boxes of the drawings', () => {
		expect(robot).toEqual({ x: 0, y: 0, width: 64, height: 64 });
		expect(morph).toEqual({ x: 4.5, y: 9.5, width: 55, height: 47 });
		expect(drawingBox('<svg viewBox="0 0 0 10">')).toBeUndefined();
		expect(drawingBox('<svg>')).toBeUndefined();
	});

	it('parks the robot where its center falls in the drawing of the head', () => {
		if (robot === undefined || morph === undefined) throw new Error('a box that reads');
		// A head of 110 × 94 pixels at 300 × 200: two pixels a unit of the grid.
		const place = morphPlace({ x: 300, y: 200, width: 110, height: 94 }, 128, robot, morph);
		expect(place.origin).toEqual({ x: 55, y: 45 });
		expect(place.park).toEqual({ x: 355, y: 245 });
		// A robot of 128 pixels draws two pixels a unit too: it keeps its size.
		expect(place.grow).toBe(1);
		expect(morphPlace({ x: 0, y: 0, width: 110, height: 94 }, 256, robot, morph).grow).toBe(2);
	});
});
