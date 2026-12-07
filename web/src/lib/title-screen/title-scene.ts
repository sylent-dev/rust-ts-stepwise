// The scene of the title screen (see Title screen in specs.md), from the sketch of the owner, tuned
// by them on the mock-up (block-title-scene.js of the mock-up of the interface, 2026-12-06): the
// robot comes in from the left at the height of the name and crosses it, its ink covering the
// letters; past the end of the name it turns down, loops back below, and comes up to the place of
// the head of the logo, slowly at first, then faster and faster, easing off only at the end. Its
// ink runs and goes piece by piece, and the letters of the name show under it one by one. Parked,
// the robot takes the shapes of the head. Its durations are written here, as those of every scene
// (see Scenes in docs/design-system.md). The screen fades **Play** in once the head is there, and
// the grid of the ground over the whole scene.

import { robotDrawing, robotToLogoDrawing } from '#lib/elements.ts';
import { drawDrips, drawInk, INK, type InkPoint } from './title-ink.ts';
import {
	drawingBox,
	morphFrame,
	morphPlace,
	namedFigures,
	robotFigures,
	type MorphPlace
} from './title-morph.ts';
import { timeDone, titleWay, wayDone, wayPoint, type Curve, type Way } from './title-way.ts';

/** The durations of the scene, in milliseconds, and the size of its robot. */
export const SCENE = {
	/** The robot on its way, from coming in to parking. */
	travel: 2000,
	/**
	 * Its speed along its way: from almost still, a quarter of the time for the first 6 % of the
	 * way, to its top speed at two thirds of the time, then easing off; it parks still moving a
	 * little, at a fifth of its mean speed, and becomes the head.
	 */
	speed: [0.75, 0.05, 0.55, 0.9] satisfies Curve,
	/** The robot taking the shapes of the head. */
	morph: 640,
	/** **Play** fading in once the head is there, coming down a little. */
	play: 420,
	/** The size of the robot for the size of the letters: 140 pixels at 96, as the mock-up draws it. */
	robot: 140 / 96
} as const;

/** The whole scene, over which the grid of the ground fades in. */
export const SCENE_TIME = SCENE.travel + SCENE.morph + SCENE.play;

/** The curve of the morph, which starts and stops gently, as the mock-up draws it. */
function easeInOut(t: number): number {
	return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
}

// The drawings of the morph, read once.
const ROBOT_START = robotFigures(robotDrawing);
const HEAD_END = namedFigures(robotToLogoDrawing);
const ROBOT_BOX = drawingBox(robotDrawing);
const MORPH_BOX = drawingBox(robotToLogoDrawing);

/** What the scene moves, on the title screen. */
export interface SceneParts {
	/** The screen, whose box is the stage of the scene. */
	readonly screen: HTMLElement;
	/** The head of the logo, beside the name. */
	readonly head: HTMLImageElement;
	/** The name, whose letters show one by one. */
	readonly name: HTMLElement;
	/** The canvas of the ink, over the name, as large as the screen. */
	readonly canvas: HTMLCanvasElement;
	/** The robot, over its ink. */
	readonly robot: HTMLImageElement;
	/** What holds the drawing of the robot that becomes the head (robot-to-logo.svg). */
	readonly morph: HTMLElement;
}

/** Hides what the scene shows: the head of the logo and the letters of the name. */
export function hideForScene({ head, name }: SceneParts): void {
	head.style.opacity = '0';
	name.style.clipPath = 'inset(0 100% 0 0)';
}

/** The screen at rest, as the scene leaves it, whenever it ends. */
export function showAtRest({ head, name, canvas, robot, morph }: SceneParts): void {
	head.style.opacity = '';
	name.style.clipPath = '';
	canvas.getContext('2d')?.clearRect(0, 0, canvas.width, canvas.height);
	robot.style.visibility = '';
	morph.style.visibility = '';
}

/** A letter of the name: its middle, in the pixels of the screen, and its right edge in the name. */
interface Letter {
	readonly middle: number;
	readonly right: number;
}

function lettersOf(name: HTMLElement, screen: DOMRect): Letter[] {
	const text = [...name.childNodes].find((node) => node instanceof Text);
	if (text === undefined) return [];
	const box = name.getBoundingClientRect();
	const range = document.createRange();
	return Array.from({ length: text.length }, (_, index) => {
		range.setStart(text, index);
		range.setEnd(text, index + 1);
		const letter = range.getBoundingClientRect();
		return { middle: letter.left + letter.width / 2 - screen.left, right: letter.right - box.left };
	});
}

/** The shapes of the drawing of the morph, by the name of their part. */
function morphShapes(morph: HTMLElement): Map<string, Element> {
	const shapes = new Map<string, Element>();
	for (const part of HEAD_END.keys()) {
		const shape = morph.querySelector(`.${part.split(' ').join('.')}`);
		if (shape !== null) shapes.set(part, shape);
	}
	return shapes;
}

/**
 * Plays the scene on the parts of the screen, the head and the letters already hidden, and tells
 * `onArrived` once the head is there. Returns what ends it at once, leaving the screen at rest, or
 * `undefined` when it can't play (a drawing that doesn't read, a page without a canvas): the screen
 * then shows at rest.
 */
export function playTitleScene(parts: SceneParts, onArrived: () => void): (() => void) | undefined {
	const { screen, head, name, canvas, robot, morph } = parts;
	const paint = canvas.getContext('2d');
	const drawing = morph.querySelector('svg');
	if (
		paint === null ||
		drawing === null ||
		ROBOT_BOX === undefined ||
		MORPH_BOX === undefined ||
		ROBOT_START.size === 0
	)
		return undefined;

	// Where the head and the letters stand, in the pixels of the screen.
	const stage = screen.getBoundingClientRect();
	const headBox = head.getBoundingClientRect();
	const nameBox = name.getBoundingClientRect();
	const letters = lettersOf(name, stage);
	const fontSize = parseFloat(getComputedStyle(name).fontSize);
	const size = fontSize * SCENE.robot;
	const width = fontSize * INK.width;
	const headPlace = { x: headBox.left - stage.left, y: headBox.top - stage.top };
	const place: MorphPlace = morphPlace(
		{ ...headPlace, width: headBox.width, height: headBox.height },
		size,
		ROBOT_BOX,
		MORPH_BOX
	);
	const way: Way = titleWay(place.park, nameBox.right - stage.left, stage.height, size);

	// The ink, over the letters, in the yellow of the paint of the map.
	const ratio = devicePixelRatio || 1;
	canvas.width = Math.round(stage.width * ratio);
	canvas.height = Math.round(stage.height * ratio);
	paint.scale(ratio, ratio);
	paint.fillStyle = paint.strokeStyle = getComputedStyle(screen)
		.getPropertyValue('--paint-yellow')
		.trim();
	paint.lineCap = 'round';

	// The robot, and the drawing of the morph laid over the head, hidden until the robot parks.
	robot.style.width = robot.style.height = `${String(size)}px`;
	robot.style.visibility = 'visible';
	Object.assign(morph.style, {
		left: `${String(headPlace.x)}px`,
		top: `${String(headPlace.y)}px`,
		width: `${String(headBox.width)}px`,
		height: `${String(headBox.height)}px`,
		transformOrigin: `${String(place.origin.x)}px ${String(place.origin.y)}px`
	});
	const shapes = morphShapes(morph);
	const face = morph.querySelector('.face');
	const mouth = morph.querySelector<SVGElement>('.mouth');
	mouth?.style.setProperty('stroke-dasharray', '1');

	const robotAt = (distance: number): string => {
		const { x, y, angle } = wayPoint(way, distance);
		return `translate(${String(x - size / 2)}px, ${String(y - size / 2)}px) rotate(${String(angle + Math.PI / 2)}rad)`;
	};

	const showMorph = (progress: number): void => {
		const frame = morphFrame(ROBOT_START, HEAD_END, place.grow, easeInOut(progress));
		for (const [part, figures] of frame.parts) {
			const shape = shapes.get(part);
			for (const [figure, value] of figures) shape?.setAttribute(figure, String(value));
		}
		face?.setAttribute('opacity', String(frame.face));
		mouth?.setAttribute('stroke-dashoffset', String(frame.mouth));
		morph.style.transform = `scale(${String(frame.scale)})`;
	};

	// The points of the ink still on the screen, and how many points the robot has left.
	const points: InkPoint[] = [];
	let count = 0;
	let painted = 0;
	let shown = 0;
	let parked = false;
	let arrived = false;
	let first: number | undefined;
	let asked = 0;

	const frame = (now: number): void => {
		first ??= now;
		const time = now - first;
		const distance = way.length * wayDone(SCENE.speed, time / SCENE.travel);
		for (; painted + INK.step <= distance; painted += INK.step) {
			const along = painted + INK.step;
			const { x, y, angle } = wayPoint(way, along);
			const at = SCENE.travel * timeDone(SCENE.speed, along / way.length);
			points.push({ x, y, nx: -Math.sin(angle), ny: Math.cos(angle), at, index: count });
			count += 1;
		}
		while (points[0] !== undefined && time - points[0].at > INK.lasts) points.shift();
		const until = time < SCENE.travel ? Infinity : SCENE.travel + SCENE.morph;
		paint.clearRect(0, 0, stage.width, stage.height);
		drawInk(paint, points, time, width, until);
		drawDrips(paint, points, time, width, until);

		// A letter shows once the robot has passed its middle, under the ink that covers it.
		const { x } = wayPoint(way, distance);
		while (distance < way.length / 2 && x >= (letters[shown]?.middle ?? Infinity)) shown += 1;
		const last = letters[shown - 1];
		if (shown === letters.length) name.style.clipPath = '';
		else if (last !== undefined)
			name.style.clipPath = `polygon(-40px -60px, ${String(last.right)}px -60px, ${String(last.right)}px 200%, -40px 200%)`;

		if (time < SCENE.travel) robot.style.transform = robotAt(distance);
		else if (!arrived) {
			// Parked, the robot becomes the head, then the head itself takes its place.
			if (!parked) {
				parked = true;
				robot.style.visibility = '';
				morph.style.visibility = 'visible';
			}
			const progress = Math.min(1, (time - SCENE.travel) / SCENE.morph);
			showMorph(progress);
			if (progress >= 1) {
				arrived = true;
				head.style.opacity = '';
				morph.style.visibility = '';
				onArrived();
			}
		}
		// The ink is all gone once the head is there: nothing moves after it.
		if (!arrived) asked = requestAnimationFrame(frame);
	};
	asked = requestAnimationFrame(frame);

	return () => {
		cancelAnimationFrame(asked);
		showAtRest(parts);
	};
}
