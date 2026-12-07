// The robot that becomes the head of the logo at the end of the scene of the title screen (see
// Title screen in specs.md): parked on the place of the head and facing up, it takes the shapes of
// the head, without swinging: the body widens, the visor slides to the middle, the eyes go under
// the arcs of the logo, the tracks go into the body and the bay becomes the mouth. Its shapes
// start as robot.svg draws them and end as robot-to-logo.svg does, each read from its file (see
// World elements in docs/technical-choices.md): this module holds no figure of a drawing. Pure.

import type { Point } from './title-way.ts';

/** The parts of robot.svg, in the order it draws them, each named as robot-to-logo.svg names it. */
export const ROBOT_PARTS = [
	'track left',
	'track right',
	'body',
	'visor',
	'eye left',
	'eye right',
	'bay'
] as const;

/** A part of the robot. */
export type RobotPart = (typeof ROBOT_PARTS)[number];

/** The figures of a shape that the robot moves as it becomes the head. */
const MOVED = [
	'x',
	'y',
	'width',
	'height',
	'rx',
	'cx',
	'cy',
	'r',
	'stroke-width',
	'opacity'
] as const;

/** The figures of a shape, by their names. */
export type Figures = ReadonlyMap<string, number>;

/** The figures of each part, by its name. */
export type PartFigures = ReadonlyMap<string, Figures>;

/** What a figure is when a drawing doesn't write it: a shape is opaque. */
const UNWRITTEN: Readonly<Record<string, number>> = { opacity: 1 };

/** The face of the logo comes in once the robot has done 45 % of the way to the head. */
const FACE_FROM = 0.45;

/** The mouth is drawn once the robot has done half the way to the head. */
const MOUTH_FROM = 0.5;

/** The shapes of an SVG drawing, in its order: their attributes, by their names. */
function shapesOf(drawing: string): Map<string, string>[] {
	return [...drawing.matchAll(/<(?:rect|circle|path)\b([^>]*?)\/>/gu)].map(
		([, attributes]) =>
			new Map(
				[...(attributes ?? '').matchAll(/([\w-]+)="([^"]*)"/gu)].map(([, name, value]) => [
					name ?? '',
					value ?? ''
				])
			)
	);
}

/** The figures of a shape that the robot moves, those that it writes as numbers. */
function figuresOf(attributes: ReadonlyMap<string, string>): Figures {
	const figures = new Map<string, number>();
	for (const name of MOVED) {
		const value = Number(attributes.get(name) ?? Number.NaN);
		if (Number.isFinite(value)) figures.set(name, value);
	}
	return figures;
}

/** The parts of robot.svg, by their order; a drawing with another number of shapes gives none. */
export function robotFigures(robot: string): PartFigures {
	const shapes = shapesOf(robot);
	if (shapes.length !== ROBOT_PARTS.length) return new Map();
	return new Map(shapes.map((shape, index) => [ROBOT_PARTS[index] ?? '', figuresOf(shape)]));
}

/** The parts of a drawing that names them, by their class. */
export function namedFigures(drawing: string): PartFigures {
	const parts = new Map<string, Figures>();
	for (const shape of shapesOf(drawing)) {
		const name = shape.get('class');
		if (name !== undefined) parts.set(name, figuresOf(shape));
	}
	return parts;
}

/** The box of an SVG drawing, its `viewBox`, in its units. */
export interface DrawingBox {
	readonly x: number;
	readonly y: number;
	readonly width: number;
	readonly height: number;
}

/** The `viewBox` of a drawing; `undefined` when it has none that reads. */
export function drawingBox(drawing: string): DrawingBox | undefined {
	const figures = /\bviewBox="([^"]*)"/u
		.exec(drawing)?.[1]
		?.trim()
		.split(/[\s,]+/u)
		.map(Number);
	if (figures?.length !== 4 || !figures.every(Number.isFinite)) return undefined;
	const [x = 0, y = 0, width = 0, height = 0] = figures;
	return width > 0 && height > 0 ? { x, y, width, height } : undefined;
}

const mix = (from: number, to: number, share: number): number => from + (to - from) * share;

/** A share of the morph from the moment `from`, 0 before it, 1 at its end. */
function after(progress: number, from: number): number {
	return Math.max(0, Math.min(1, (progress - from) / (1 - from)));
}

/** What the shapes are at a moment of the morph. */
export interface MorphFrame {
	/** The figures of each part of the robot, those that robot.svg or the head writes. */
	readonly parts: PartFigures;
	/** The opacity of the face of the logo, which isn't the robot's. */
	readonly face: number;
	/** How much of the mouth is still to draw, from 1 to 0, along its length. */
	readonly mouth: number;
	/** The size of the whole drawing, from the size of the robot to the size of the head. */
	readonly scale: number;
}

/**
 * The shapes at a moment of the morph, `progress` going from 0 to 1 on the curve of the scene:
 * each figure from the robot, `start`, to the head, `end`, and `scale` from `grow` to 1.
 */
export function morphFrame(
	start: PartFigures,
	end: PartFigures,
	grow: number,
	progress: number
): MorphFrame {
	const parts = new Map<string, Figures>();
	for (const [part, from] of start) {
		const to = end.get(part);
		if (to === undefined) continue;
		const figures = new Map<string, number>();
		for (const name of new Set([...from.keys(), ...to.keys()])) {
			const first = from.get(name) ?? UNWRITTEN[name];
			const last = to.get(name) ?? UNWRITTEN[name];
			if (first !== undefined && last !== undefined) figures.set(name, mix(first, last, progress));
		}
		parts.set(part, figures);
	}
	return {
		parts,
		face: after(progress, FACE_FROM),
		mouth: 1 - after(progress, MOUTH_FROM),
		scale: mix(grow, 1, progress)
	};
}

/** Where the robot parks and how the drawing of the morph stands over the head. */
export interface MorphPlace {
	/** Where the robot parks: its center, in the pixels of the screen. */
	readonly park: Point;
	/** The size of the robot for the size of the head, which the drawing goes from. */
	readonly grow: number;
	/** The center of the robot in the drawing of the morph, in its pixels, which it grows from. */
	readonly origin: Point;
}

/**
 * Where the robot parks and how the drawing of the morph grows, its box laid over the head of the
 * logo, at `head` in the pixels of the screen: the robot, `size` pixels wide, and the head share
 * the grid of their drawings (robot.svg, and the frame of the logo that robot-to-logo.svg takes),
 * so that the robot parks where its center falls in the drawing of the head.
 */
export function morphPlace(
	head: DrawingBox,
	size: number,
	robot: DrawingBox,
	morph: DrawingBox
): MorphPlace {
	const unit = head.width / morph.width;
	const origin = {
		x: (robot.x + robot.width / 2 - morph.x) * unit,
		y: (robot.y + robot.height / 2 - morph.y) * unit
	};
	return {
		park: { x: head.x + origin.x, y: head.y + origin.y },
		grow: size / robot.width / unit,
		origin
	};
}
