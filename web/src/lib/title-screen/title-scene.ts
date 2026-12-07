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
import { drawDrips, drawInk, INK, inkBlur, inkStep, type InkPoint } from './title-ink.ts';
import {
	drawingBox,
	morphFrame,
	morphPlace,
	namedFigures,
	robotFigures,
	type MorphPlace
} from './title-morph.ts';
import {
	lettersPassed,
	timeDone,
	titleWay,
	wayDone,
	wayPoint,
	type Curve,
	type Way
} from './title-way.ts';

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
	/** The blur of the filter that makes the ink liquid, which grows with the name. */
	readonly blur: SVGElement;
}

/** What the scene tells the screen. */
export interface SceneEvents {
	/** The head is there: the screen brings **Play**. */
	readonly onArrived: () => void;
	/** A frame threw: the screen is left at rest, and the error written for the developer. */
	readonly onFailed: (error: unknown) => void;
}

/**
 * The room that the clip of the name leaves around the letters shown, in pixels: left of its box,
 * where the round of the `s` passes it, and above it; below, as much as the name is high.
 */
const LETTER_ROOM = { left: 40, above: 60 } as const;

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

/**
 * The shapes of the drawing of the morph, by the name of their part: their class, as the drawing
 * writes it, which is how its figures were read (`namedFigures`).
 */
function morphShapes(morph: HTMLElement): Map<string, Element> {
	const shapes = new Map<string, Element>();
	for (const shape of morph.querySelectorAll('[class]')) {
		const part = shape.getAttribute('class');
		if (part !== null && HEAD_END.has(part)) shapes.set(part, shape);
	}
	return shapes;
}

const px = (value: number): string => `${String(value)}px`;

/**
 * Plays the scene on the parts of the screen, the head and the letters already hidden. Returns
 * what ends it at once, leaving the screen at rest, as its end does; or `undefined` when it can't
 * play (a drawing that doesn't read, a page without a canvas, a head not drawn yet): the screen
 * then shows at rest.
 */
export function playTitleScene(
	parts: SceneParts,
	{ onArrived, onFailed }: SceneEvents
): (() => void) | undefined {
	const { screen, head, name, canvas, robot, morph, blur } = parts;
	const paint = canvas.getContext('2d');
	const drawing = morph.querySelector('svg');
	const headBox = head.getBoundingClientRect();
	if (
		paint === null ||
		drawing === null ||
		ROBOT_BOX === undefined ||
		MORPH_BOX === undefined ||
		ROBOT_START.size === 0 ||
		headBox.width === 0
	)
		return undefined;

	// Where the head and the letters stand, in the pixels of the screen.
	const stage = screen.getBoundingClientRect();
	const nameBox = name.getBoundingClientRect();
	const letters = lettersOf(name, stage);
	const middles = letters.map(({ middle }) => middle);
	const letterSize = parseFloat(getComputedStyle(name).fontSize);
	const size = letterSize * SCENE.robot;
	const step = inkStep(letterSize);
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
	blur.setAttribute('stdDeviation', String(inkBlur(letterSize)));

	// The robot, and the drawing of the morph, hidden until the robot parks.
	robot.style.width = robot.style.height = px(size);
	robot.style.visibility = 'visible';
	const shapes = morphShapes(morph);
	const face = morph.querySelector('.face');
	const mouth = morph.querySelector<SVGElement>('.mouth');
	mouth?.style.setProperty('stroke-dasharray', '1');

	const robotAt = (distance: number): string => {
		const { x, y, angle } = wayPoint(way, distance);
		return `translate(${px(x - size / 2)}, ${px(y - size / 2)}) rotate(${String(angle + Math.PI / 2)}rad)`;
	};

	// The drawing of the morph, laid over the head and grown around the center of the robot by the
	// size of its box rather than by a transform, so that it is drawn sharp at every size.
	const showMorph = (progress: number): void => {
		const frame = morphFrame(ROBOT_START, HEAD_END, place.grow, easeInOut(progress));
		for (const [part, figures] of frame.parts) {
			const shape = shapes.get(part);
			for (const [figure, value] of figures) shape?.setAttribute(figure, String(value));
		}
		face?.setAttribute('opacity', String(frame.face));
		mouth?.setAttribute('stroke-dashoffset', String(frame.mouth));
		Object.assign(morph.style, {
			left: px(headPlace.x + place.origin.x * (1 - frame.scale)),
			top: px(headPlace.y + place.origin.y * (1 - frame.scale)),
			width: px(headBox.width * frame.scale),
			height: px(headBox.height * frame.scale)
		});
	};

	// The points of the ink still on the screen, and how many points the robot has left.
	const points: InkPoint[] = [];
	let count = 0;
	let painted = 0;
	let parked = false;
	let arrived = false;
	let first: number | undefined;
	let frameRequest = 0;

	const end = (): void => {
		cancelAnimationFrame(frameRequest);
		showAtRest(parts);
	};

	const draw = (time: number): void => {
		const distance = way.length * wayDone(SCENE.speed, time / SCENE.travel);
		for (; painted + step <= distance; painted += step) {
			const along = painted + step;
			const { x, y, angle } = wayPoint(way, along);
			const at = SCENE.travel * timeDone(SCENE.speed, along / way.length);
			points.push({ x, y, nx: -Math.sin(angle), ny: Math.cos(angle), at, index: count });
			count += 1;
		}
		while (points[0] !== undefined && time - points[0].at > INK.lasts) points.shift();
		const until = time < SCENE.travel ? Infinity : SCENE.travel + SCENE.morph;
		paint.clearRect(0, 0, stage.width, stage.height);
		drawInk(paint, points, time, letterSize, until);
		drawDrips(paint, points, time, letterSize, until);

		// A letter shows once the robot has passed its middle, under the ink that covers it.
		const shown = lettersPassed(middles, way, distance);
		const last = letters[shown - 1];
		if (shown === letters.length) name.style.clipPath = '';
		else if (last !== undefined) {
			const { left, above } = LETTER_ROOM;
			name.style.clipPath = `polygon(${px(-left)} ${px(-above)}, ${px(last.right)} ${px(-above)}, ${px(last.right)} 200%, ${px(-left)} 200%)`;
		}

		if (time < SCENE.travel) {
			robot.style.transform = robotAt(distance);
			return;
		}
		// Parked, the robot becomes the head, then the head itself takes its place.
		if (!parked) {
			parked = true;
			robot.style.visibility = '';
			morph.style.visibility = 'visible';
		}
		const progress = Math.min(1, (time - SCENE.travel) / SCENE.morph);
		showMorph(progress);
		if (progress < 1) return;
		// The ink is all gone once the head is there: nothing moves after it, and the screen is at
		// rest, as a scene ended at once leaves it, whatever frames were missed.
		arrived = true;
		showAtRest(parts);
		onArrived();
	};

	const frame = (now: number): void => {
		first ??= now;
		try {
			draw(now - first);
		} catch (error) {
			end();
			onFailed(error);
			return;
		}
		if (!arrived) frameRequest = requestAnimationFrame(frame);
	};
	frameRequest = requestAnimationFrame(frame);
	return end;
}
