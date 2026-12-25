// The photo of a learner drawn again as a manga (see Robot driving licence in specs.md and Photo as
// a manga in docs/technical-choices.md): black lines, then white, two screens of dots or ink. The
// steps are those that the users of OpenCV know: smooth the light but keep the edges (a bilateral
// filter), find the lines (a difference of Gaussians), and turn the light that is left into dots.
// It knows no color: it says how much ink each point takes. The values were tuned by eye with the
// owner, on photos of faces of several skins, in the section *Robot driving licence* of
// docs/mockups/interface.html.

import type { Picture } from './picture.ts';

/**
 * A plane of light: one number per point, row after row, from 0, black, to 255, white. The numbers
 * are lights and no longer colors, so that each step reads the one before.
 */
interface Plane {
	readonly width: number;
	readonly height: number;
	readonly light: Float32Array;
}

/**
 * The light is counted as the eye does, a step in the dark as much as one in the light, so that the
 * features of a dark face are kept as those of a light one.
 */
const EYE = 0.6;

/** What red, green and blue each give to the light of a point. */
const LIGHT_OF = { red: 0.299, green: 0.587, blue: 0.114 };

/**
 * How the light is smoothed: how many points around each one count, how fast they count less with
 * their distance, and how far the light of two points may be to be mixed. The tones are smoothed
 * many times, into flat areas; the lines are read on a picture hardly smoothed, which still has the
 * eyelids and the lips.
 */
const SMOOTHING = { reach: 6, spread: Math.sqrt(12), near: 26, forTones: 7, forLines: 1 };

/**
 * How the lines are found: where the picture blurred a little is darker than blurred more, by more
 * than a part of its own light, so that a line shows on a dark skin as on a light one. `width` is
 * the one of the lines, `wider` how much more the second blur spreads, `strength` how many lines
 * are found, `from` what a line starts from, `ink` how black it is, and `floor` keeps the darkest
 * points from counting without end.
 */
const LINES = { width: 2, wider: 1.6, strength: 62, from: 0.45, ink: 10, floor: 4 };

/**
 * How the light becomes white, dots or ink, once stretched between the darkest and the lightest of
 * this photo, but for the few points beyond `low` and `high`: from `white` up, paper; under `ink`,
 * ink; between them, a screen of light dots or, under `middle`, of dark ones. `apart` is the
 * distance between two dots, along the diagonals; `edge`, how sharp they are.
 */
const TONES = { low: 0.04, high: 0.9, white: 0.74, middle: 0.5, ink: 0.2 };
const DOTS = { apart: 10, light: 0.8, dark: 0.6, edge: 26 };

/** Draws `photo` as a manga: how much ink each of its points takes, from 0, the paper, to 255. */
export function mangaInk(photo: Picture): Uint8ClampedArray<ArrayBuffer> {
	const seen = lightOf(photo);
	const paper = screened(smoothed(seen, SMOOTHING.forTones));
	const lines = paperOfLines(smoothed(seen, SMOOTHING.forLines));
	const ink = new Uint8ClampedArray(paper.length);
	for (let point = 0; point < ink.length; point += 1) {
		ink[point] = 255 * (1 - Math.min(paper[point] ?? 1, lines[point] ?? 1));
	}
	return ink;
}

/** The light of each point of a photo, as the eye counts it. */
function lightOf({ width, height, data }: Picture): Plane {
	const light = new Float32Array(width * height);
	for (let point = 0; point < light.length; point += 1) {
		const red = data[4 * point] ?? 0;
		const green = data[4 * point + 1] ?? 0;
		const blue = data[4 * point + 2] ?? 0;
		const whole = LIGHT_OF.red * red + LIGHT_OF.green * green + LIGHT_OF.blue * blue;
		light[point] = 255 * (whole / 255) ** EYE;
	}
	return { width, height, light };
}

/** The bell curve: how much what is `away` counts, 1 at its middle. */
function bell(away: number, spread: number): number {
	return Math.exp(-(away * away) / (2 * spread * spread));
}

/** How much each neighbor of a point counts, from `reach` points before it to `reach` after. */
function neighborWeights(reach: number, spread: number): Float32Array {
	return Float32Array.from({ length: 2 * reach + 1 }, (_, index) => bell(index - reach, spread));
}

/** One way through a plane: its lines, and the points of each line. */
interface Way {
	readonly lines: number;
	/** The distance from the start of a line to the one of the next. */
	readonly betweenLines: number;
	readonly length: number;
	/** The distance from a point of a line to the next one. */
	readonly step: number;
}

/** The two ways through a plane: along its rows, then along its columns. */
function waysThrough({ width, height }: Plane): readonly [Way, Way] {
	return [
		{ lines: height, betweenLines: width, length: width, step: 1 },
		{ lines: width, betweenLines: 1, length: height, step: width }
	];
}

/**
 * The light smoothed `times` times, its edges kept: each point becomes the mean of its neighbors of
 * a close light, along the rows, then along the columns.
 */
function smoothed(plane: Plane, times: number): Plane {
	const { reach, spread, near } = SMOOTHING;
	const alike = Float32Array.from({ length: 256 }, (_, apart) => bell(apart, near));
	const close = neighborWeights(reach, spread);
	let from = plane.light;
	for (let time = 0; time < times; time += 1) {
		for (const { lines, betweenLines, length, step } of waysThrough(plane)) {
			const to = new Float32Array(from.length);
			for (let line = 0; line < lines; line += 1) {
				for (let place = 0; place < length; place += 1) {
					const point = line * betweenLines + place * step;
					const own = from[point] ?? 0;
					const last = Math.min(reach, length - 1 - place);
					let total = 0;
					let weights = 0;
					for (let away = Math.max(-reach, -place); away <= last; away += 1) {
						const light = from[point + away * step] ?? 0;
						const apart = Math.trunc(Math.abs(light - own));
						const weight = (alike[apart] ?? 0) * (close[away + reach] ?? 0);
						total += light * weight;
						weights += weight;
					}
					to[point] = total / weights;
				}
			}
			from = to;
		}
	}
	return { ...plane, light: from };
}

/** The light blurred, its edges too; past a side of the picture, its last point goes on. */
function blurred(plane: Plane, spread: number): Float32Array {
	const reach = Math.ceil(spread * 2.5);
	const close = neighborWeights(reach, spread);
	const weights = close.reduce((sum, weight) => sum + weight, 0);
	let from = plane.light;
	for (const { lines, betweenLines, length, step } of waysThrough(plane)) {
		const to = new Float32Array(from.length);
		for (let line = 0; line < lines; line += 1) {
			for (let place = 0; place < length; place += 1) {
				let total = 0;
				for (let away = -reach; away <= reach; away += 1) {
					const neighbor = Math.min(length - 1, Math.max(0, place + away));
					total += (from[line * betweenLines + neighbor * step] ?? 0) * (close[away + reach] ?? 0);
				}
				to[line * betweenLines + place * step] = total / weights;
			}
		}
		from = to;
	}
	return from;
}

/** What the lines leave of the paper, from 0, ink, to 1. */
function paperOfLines(plane: Plane): Float32Array {
	const { width, wider, strength, from, ink, floor } = LINES;
	const thin = blurred(plane, width);
	const wide = blurred(plane, width * wider);
	return thin.map((light, point) => {
		const around = wide[point] ?? light;
		const above = (strength * (light - around)) / (around + floor) + from;
		return above > 0 ? 1 : 1 + Math.tanh(ink * above);
	});
}

/** What the tones leave of the paper, from 0, ink, to 1: paper, one of two screens, or ink. */
function screened({ width, light }: Plane): Float32Array {
	const sorted = light.toSorted();
	const [darkest = 0, lightest = 255] = [TONES.low, TONES.high].map(
		(part) => sorted[Math.floor(sorted.length * part)]
	);
	return light.map((value, point) => {
		const tone = (value - darkest) / Math.max(1, lightest - darkest);
		if (tone > TONES.white) return 1;
		if (tone < TONES.ink) return 0;
		const size = tone > TONES.middle ? DOTS.light : DOTS.dark;
		return (
			1 / (1 + Math.exp((waveAt(point % width, Math.floor(point / width)) - size) * DOTS.edge))
		);
	});
}

/** The wave whose tops are the dots of a screen, at 45 degrees, from 0 to 1. */
function waveAt(x: number, y: number): number {
	const turn = Math.PI / DOTS.apart;
	return 0.5 + (Math.cos((x + y) * turn) + Math.cos((x - y) * turn)) / 4;
}
