// The path of the levels on the home screen (see Home screen in specs.md): a stone per level, in
// rows, left to right then back, the path turning at the ends of the rows only. A chapter that
// doesn't fit in the room left on its row starts the next row, the path running on to the end of
// its row; one longer than a row starts a row and has rows of its own, in one tall band, and the
// next chapter starts a row after it. The path ends at the robot driving licence, after the last
// stone. Laid out from the number of levels of each chapter alone, so that adding levels or
// chapters needs no new design; in the pixels of the path, which the screen draws as they are. The
// reference is the mock-up, docs/mockups/interface/block-home.js.

import type { TabPress } from '#lib/shell/tab-keys.ts';

/** The room between two stones of a row: eight stones to a row. */
const STONE_STEP = 100;

/** The room added between the last stone of a chapter and the first of the next, on a row. */
const CHAPTER_GAP = 24;

/** The room between two rows: the diameter of a half-turn. */
const ROW_STEP = 130;

/** The places of the first and the last stone of a row, where the path turns. */
const ROW_START = 100;
const ROW_END = 800;

/** The width of the path, its bands and its half-turns within it. */
export const PATH_WIDTH = 900;

/** Half a stone of 44 pixels. */
const STONE_RADIUS = 22;

/** How far above the center of a stone the robot stands, astride its top. */
export const ROBOT_RISE = STONE_RADIUS;

/** The size of the licence at the end of the path, which its card has at that width. */
export const LICENCE = { width: 176, height: 110 };

/** How far from the center of the last stone the licence starts, on its row. */
const LICENCE_GAP = 90;

/**
 * The room that the title of a stone takes on its right, from its center, as the mock-up keeps it:
 * half the stone, 8 pixels, and a title of up to 230 pixels.
 */
const TITLE_ROOM = 260;

/** The height of the first row, under the number and the name of its chapter. */
const FIRST_ROW = 98;

/** The room under the last row, for the licence, taller than a stone and the squares of its maps. */
const AFTER_LAST_ROW = 80;

/**
 * How far a band reaches past its stones: to each side; above them, for the number and the name
 * of its chapter; under them, for the squares of the maps, 2 pixels from its edge (the owner,
 * 2026-12-06).
 */
const BAND_SIDE = 52;
const BAND_ABOVE = 86;
const BAND_UNDER = 32;

/** The way a row goes: to the right, or back to the left. */
type Way = 1 | -1;

/** A place that the line of the path goes through. */
export interface Stop {
	readonly x: number;
	readonly y: number;
	/** The way its row goes, where the path turns after its last stone. */
	readonly way: Way;
}

/** The stone of a level, by its center. */
export interface Stone extends Stop {
	/** The number of its level, from 1. */
	readonly number: number;
	/** The place of its chapter among the chapters, from 0. */
	readonly chapter: number;
}

/** The licence at the end of the path: where the line stops, under the card, and its corner. */
export interface PathEnd extends Stop {
	readonly left: number;
	readonly top: number;
}

/** The band of a chapter, behind its stones. */
export interface Band {
	/** The place of its chapter among the chapters, from 0. */
	readonly chapter: number;
	readonly left: number;
	readonly top: number;
	readonly width: number;
	readonly height: number;
}

/** The path of the levels: their stones in the order of the levels, the bands, its end, its height. */
export interface PathLayout {
	readonly stones: readonly Stone[];
	readonly bands: readonly Band[];
	readonly licence: PathEnd;
	readonly height: number;
}

/** The end of the rows where the path turns after a place, on the side its row goes. */
function turnAt(stop: Stop): number {
	return stop.way > 0 ? ROW_END : ROW_START;
}

/** The band behind `stones`, which reaches the ends of the rows where the path turns in it. */
function bandOf(chapter: number, stones: readonly Stone[]): Band {
	const last = Math.max(...stones.map(({ y }) => y));
	const turns = stones.filter(({ y }) => y !== last).map(turnAt);
	const xs = [...stones.map(({ x }) => x), ...turns];
	const left = Math.min(...xs) - BAND_SIDE;
	const top = Math.min(...stones.map(({ y }) => y)) - BAND_ABOVE;
	return {
		chapter,
		left,
		top,
		width: Math.max(...xs) + BAND_SIDE - left,
		height: last + BAND_UNDER - top
	};
}

/**
 * The licence after the last place of the path: on its row, no further than a band reaches, or, as
 * a stone would stand there, at the end where the next row starts.
 */
function licenceAfter(last: Stop): PathEnd {
	const room = Math.abs(turnAt(last) - last.x) + BAND_SIDE;
	if (room >= LICENCE_GAP + LICENCE.width) {
		const x = last.x + last.way * LICENCE_GAP;
		return licenceAt({ x, y: last.y, way: last.way }, x);
	}
	const way = last.way > 0 ? -1 : 1;
	const x = turnAt(last);
	return licenceAt({ x, y: last.y + ROW_STEP, way }, x - way * STONE_RADIUS);
}

/** The licence where the line stops, its side towards the path at `side`. */
function licenceAt(stop: Stop, side: number): PathEnd {
	const left = stop.way > 0 ? side : side - LICENCE.width;
	return { ...stop, left, top: stop.y - LICENCE.height / 2 };
}

/** Lays out the path of chapters of `chapters` levels each, in their order. */
export function layOutPath(chapters: readonly number[]): PathLayout {
	const stones: Stone[] = [];
	const bands: Band[] = [];
	let x = ROW_START;
	let y = FIRST_ROW;
	let way: Way = 1;
	// Whether the row holds no stone yet, and whether the chapter before took rows of its own.
	let empty = true;
	let alone = false;
	const room = (): number => (way > 0 ? ROW_END - x : x - ROW_START);
	const nextRow = (): void => {
		y += ROW_STEP;
		way = way > 0 ? -1 : 1;
		x = way > 0 ? ROW_START : ROW_END;
		empty = true;
	};
	chapters.forEach((count, chapter) => {
		const span = (count - 1) * STONE_STEP;
		const longer = span > ROW_END - ROW_START;
		if (!empty) {
			const gap = STONE_STEP + CHAPTER_GAP;
			if (room() >= gap + span && !alone && !longer) x += way * gap;
			else nextRow();
		}
		alone = longer;
		const own: Stone[] = [];
		for (let place = 0; place < count; place += 1) {
			if (place > 0) {
				if (room() >= STONE_STEP) x += way * STONE_STEP;
				else nextRow();
			}
			empty = false;
			own.push({ number: stones.length + own.length + 1, chapter, x, y, way });
		}
		stones.push(...own);
		if (own.length > 0) bands.push(bandOf(chapter, own));
	});
	const licence = licenceAfter(stones.at(-1) ?? { x, y, way });
	return { stones, bands, licence, height: licence.y + AFTER_LAST_ROW };
}

/**
 * The line of the path through `stops`, in their order, as the `d` of an SVG path: a line along
 * a row, and from the last place of a row, on to its end, a half-turn and back to the first place
 * of the next row, which stands at that end. Nothing for fewer than two places.
 */
export function pathThrough(stops: readonly Stop[]): string {
	const [first, ...others] = stops;
	if (!first || others.length === 0) return '';
	const radius = ROW_STEP / 2;
	let line = `M${String(first.x)} ${String(first.y)}`;
	let from = first;
	for (const to of others) {
		if (to.y !== from.y) {
			const end = turnAt(from);
			const sweep = from.way > 0 ? 1 : 0;
			line += `L${String(end)} ${String(from.y)}A${String(radius)} ${String(radius)} 0 0 ${String(sweep)} ${String(end)} ${String(to.y)}`;
		}
		line += `L${String(to.x)} ${String(to.y)}`;
		from = to;
	}
	return line;
}

/**
 * Whether the title of a stone shows on its left, on hover: past 640 pixels, where it would pass
 * the right edge of the path on its right.
 */
export function titleOnLeft(stone: Stone): boolean {
	return stone.x > PATH_WIDTH - TITLE_ROOM;
}

/** The keys that move the robot on the path. */
const PATH_KEYS = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'] as const;

/** A key that moves the robot on the path. */
export type PathKey = (typeof PATH_KEYS)[number];

/**
 * The key of a press that moves the robot on the path; nothing for another key. Alt+← goes back a
 * page, and a shortcut of the screen holds Ctrl: only the keys alone, as on a row of tabs.
 */
export function pathKey(press: TabPress): PathKey | undefined {
	if (press.ctrlKey || press.altKey || press.metaKey) return undefined;
	return PATH_KEYS.find((key) => key === press.key);
}

/** The stone of `stones` nearest to `x`, if any. */
function nearest(stones: readonly Stone[], x: number): Stone | undefined {
	return stones.reduce<Stone | undefined>(
		(best, stone) => (best && Math.abs(best.x - x) <= Math.abs(stone.x - x) ? best : stone),
		undefined
	);
}

/**
 * The stone that a key leads to from `from`: the robot goes where the arrow points (the owner,
 * 2026-12-06, over arrows that follow the path), ← and → to the next stone of its row on that
 * side, ↑ and ↓ to the stone of the row above or under nearest to it; Home and End to the first
 * and the last level. Nothing where the arrow points to no stone.
 */
export function stoneFrom(stones: readonly Stone[], from: Stone, key: PathKey): Stone | undefined {
	switch (key) {
		case 'Home':
			return stones[0];
		case 'End':
			return stones.at(-1);
		case 'ArrowLeft':
		case 'ArrowRight': {
			const side = key === 'ArrowRight' ? 1 : -1;
			return nearest(
				stones.filter(({ x, y }) => y === from.y && Math.sign(x - from.x) === side),
				from.x
			);
		}
		case 'ArrowUp':
		case 'ArrowDown': {
			const row = from.y + (key === 'ArrowDown' ? ROW_STEP : -ROW_STEP);
			return nearest(
				stones.filter(({ y }) => y === row),
				from.x
			);
		}
	}
}
