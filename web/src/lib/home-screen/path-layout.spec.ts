import { describe, expect, it } from 'vitest';
import { CARD } from '#lib/licence/card-drawing.ts';
import {
	layOutPath,
	LICENCE,
	pathKey,
	pathThrough,
	stoneFrom,
	titleOnLeft,
	type PathLayout,
	type Stone
} from './path-layout.ts';

/** The levels of each chapter of the game, as `web/levels/chapters.toml` lists them on 2026-12-24. */
const GAME = [3, 5, 3, 4, 3, 6, 6, 7, 10, 13, 10];

/** The stone of a level, by its number. */
function stone(layout: PathLayout, number: number): Stone {
	const found = layout.stones[number - 1];
	if (!found) throw new Error(`no stone ${String(number)}`);
	return found;
}

/** The numbers of the levels of each row, from the top. */
function rows(layout: PathLayout): number[][] {
	const byRow = new Map<number, number[]>();
	for (const { number, y } of layout.stones) byRow.set(y, [...(byRow.get(y) ?? []), number]);
	return [...byRow.values()];
}

describe('the layout of the path', () => {
	it('puts the stones of a row 100 pixels apart, 24 more between two chapters', () => {
		const layout = layOutPath([3, 2]);
		expect(layout.stones.map(({ x }) => x)).toStrictEqual([100, 200, 300, 424, 524]);
		expect(new Set(layout.stones.map(({ y }) => y))).toStrictEqual(new Set([98]));
	});

	it('starts the next row with a chapter that doesn’t fit in the room left on its row', () => {
		const layout = layOutPath([3, 5]);
		expect(rows(layout)).toStrictEqual([
			[1, 2, 3],
			[4, 5, 6, 7, 8]
		]);
		// The next row goes back, from the end of the rows where the path turns.
		expect(layout.stones.slice(3).map(({ x }) => x)).toStrictEqual([800, 700, 600, 500, 400]);
		expect(stone(layout, 4)).toMatchObject({ y: 228, way: -1 });
	});

	it('holds eight levels in a row', () => {
		expect(rows(layOutPath([8]))).toStrictEqual([[1, 2, 3, 4, 5, 6, 7, 8]]);
	});

	it('gives a chapter longer than a row rows of its own, the next chapter starting a row', () => {
		expect(rows(layOutPath([2, 10, 1]))).toStrictEqual([
			[1, 2],
			[3, 4, 5, 6, 7, 8, 9, 10],
			[11, 12],
			[13]
		]);
	});

	it('lays out the 70 levels of the game, Challenges in two rows of its own', () => {
		const layout = layOutPath(GAME);
		expect(layout.stones).toHaveLength(70);
		expect(rows(layout).slice(-2)).toStrictEqual([
			[61, 62, 63, 64, 65, 66, 67, 68],
			[69, 70]
		]);
		expect(rows(layout)).toContainEqual([46, 47]);
	});

	it('gives each chapter one band, over its rows and to the ends where the path turns', () => {
		const layout = layOutPath([2, 10]);
		expect(layout.bands).toStrictEqual([
			{ chapter: 0, left: 48, top: 12, width: 204, height: 118 },
			{ chapter: 1, left: 48, top: 142, width: 804, height: 248 }
		]);
	});
});

describe('the licence at the end of the path', () => {
	it('follows the last stone on its row, whichever way the row goes', () => {
		const right = layOutPath([3]);
		expect(right.licence).toStrictEqual({ x: 390, y: 98, way: 1, left: 390, top: 43 });
		const left = layOutPath([8, 3]);
		expect(stone(left, 11)).toMatchObject({ x: 600, y: 228, way: -1 });
		expect(left.licence).toStrictEqual({ x: 510, y: 228, way: -1, left: 334, top: 173 });
	});

	it('takes the next row when it would pass the bands, the path turning before it', () => {
		// After a stone at 500, it ends at 766; after one at 600, it would end at 866, past 852.
		expect(layOutPath([5]).licence).toMatchObject({ y: 98, left: 590 });
		const layout = layOutPath([6]);
		expect(layout.licence).toStrictEqual({ x: 800, y: 228, way: -1, left: 646, top: 173 });
		expect(pathThrough([stone(layout, 6), layout.licence])).toBe(
			'M600 98L800 98A65 65 0 0 1 800 228L800 228'
		);
		expect(layOutPath([8, 6]).licence).toMatchObject({ x: 100, y: 358, way: 1, left: 78 });
	});

	it('stands beside the level 70 of the game, the path going on under it', () => {
		const layout = layOutPath(GAME);
		const last = stone(layout, 70);
		expect(layout.licence).toMatchObject({ x: last.x + 90, y: last.y, left: last.x + 90 });
		expect(layout.height).toBeGreaterThan(layout.licence.top + LICENCE.height);
	});

	it('has the size of its card', () => {
		expect(LICENCE.height).toBe(Math.floor((CARD.height * LICENCE.width) / CARD.width));
	});
});

describe('the title of a stone', () => {
	it('shows on its left past 640 pixels, where it would pass the right edge of the path', () => {
		const layout = layOutPath([8]);
		expect(layout.stones.map(titleOnLeft)).toStrictEqual([
			false,
			false,
			false,
			false,
			false,
			false,
			true,
			true
		]);
		// Two gaps between chapters bring the last stone of the row to 648.
		const gaps = layOutPath([2, 2, 2]).stones;
		expect(gaps.map(({ x }) => x)).toStrictEqual([100, 200, 324, 424, 548, 648]);
		expect(gaps.map(titleOnLeft)).toStrictEqual([false, false, false, false, false, true]);
	});
});

describe('the line of the path', () => {
	it('runs along a row, then on to its end, around a half-turn and back', () => {
		const layout = layOutPath([2, 2]);
		expect(pathThrough(layout.stones.slice(0, 2))).toBe('M100 98L200 98');
		const [, second, third] = layOutPath([2, 8]).stones;
		if (!second || !third) throw new Error('two stones');
		expect(pathThrough([second, third])).toBe('M200 98L800 98A65 65 0 0 1 800 228L800 228');
	});

	it('turns the other way at the left end', () => {
		const layout = layOutPath([8, 8, 1]);
		expect(pathThrough([stone(layout, 16), stone(layout, 17)])).toBe(
			'M100 228L100 228A65 65 0 0 0 100 358L100 358'
		);
	});

	it('is nothing for fewer than two places', () => {
		expect(pathThrough(layOutPath([1]).stones)).toBe('');
		expect(pathThrough([])).toBe('');
	});
});

describe('the keys on the path', () => {
	const layout = layOutPath([3, 5]);
	const { stones } = layout;

	it('move the robot along its row where the arrow points, whichever way the row goes', () => {
		expect(stoneFrom(stones, stone(layout, 2), 'ArrowRight')?.number).toBe(3);
		expect(stoneFrom(stones, stone(layout, 2), 'ArrowLeft')?.number).toBe(1);
		// The row of the levels 4 to 8 goes back: 5 is on the right of 6.
		expect(stoneFrom(stones, stone(layout, 6), 'ArrowRight')?.number).toBe(5);
		expect(stoneFrom(stones, stone(layout, 6), 'ArrowLeft')?.number).toBe(7);
	});

	it('move the robot to the nearest stone of the row above or under', () => {
		// The level 3 stands at 300: of the row under it, 8 at 400 is the nearest.
		expect(stoneFrom(stones, stone(layout, 3), 'ArrowDown')?.number).toBe(8);
		expect(stoneFrom(stones, stone(layout, 4), 'ArrowUp')?.number).toBe(3);
	});

	it('lead nowhere past the end of a row, above the first or under the last', () => {
		expect(stoneFrom(stones, stone(layout, 3), 'ArrowRight')).toBeUndefined();
		expect(stoneFrom(stones, stone(layout, 1), 'ArrowUp')).toBeUndefined();
		expect(stoneFrom(stones, stone(layout, 4), 'ArrowDown')).toBeUndefined();
	});

	it('are the arrows, Home and End, alone', () => {
		const press = { ctrlKey: false, altKey: false, metaKey: false };
		expect(pathKey({ ...press, key: 'ArrowUp' })).toBe('ArrowUp');
		expect(pathKey({ ...press, key: 'End' })).toBe('End');
		expect(pathKey({ ...press, key: 'Enter' })).toBeUndefined();
		expect(pathKey({ ...press, key: 'ArrowLeft', altKey: true })).toBeUndefined();
		expect(pathKey({ ...press, key: 'Home', ctrlKey: true })).toBeUndefined();
	});

	it('lead to the first and the last level with Home and End', () => {
		expect(stoneFrom(stones, stone(layout, 5), 'Home')?.number).toBe(1);
		expect(stoneFrom(stones, stone(layout, 2), 'End')?.number).toBe(8);
	});
});
