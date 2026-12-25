// What the tests of the robot driving licence share (licence.spec.ts, licence-photo.spec.ts): the way
// to its panel, and the file downloaded, read again as a picture.
import { readFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';
import type { Download, Locator, Page } from '@playwright/test';
import {
	control,
	expect,
	LAST_LEVEL,
	LEVELS,
	levelsDone,
	openLevelWith,
	solution,
	writeCode
} from './test-support.ts';

/** Level 2, of one map, a level like another. */
export const OTHER_LEVEL = { number: 2, name: 'around-the-corner' };

/** Opens a level, every other level done, itself done already or not. */
async function openLastLeft(
	page: Page,
	{ number, name }: { number: number; name: string },
	done = false
): Promise<void> {
	await openLevelWith(page, number, {
		...levelsDone(LEVELS),
		[name]: { done, passed: {}, goalSeen: true }
	});
}

/** Passes level 2, the last one left: its success panel. */
export async function completeTheGame(page: Page): Promise<Locator> {
	await openLastLeft(page, OTHER_LEVEL);
	await writeCode(page, solution(OTHER_LEVEL.name));
	await control(page, 'Run').click();
	const panel = page.getByRole('dialog', { name: 'Level 2 done!' });
	await expect(panel).toBeVisible();
	return panel;
}

/** Passes the last level on its three maps, every level done already: its success panel. */
export async function passLastLevel(page: Page): Promise<Locator> {
	await openLastLeft(page, LAST_LEVEL, true);
	await writeCode(page, solution(LAST_LEVEL.name));
	for (const map of [1, 2, 3]) {
		await page.getByRole('tab', { name: `Map ${String(map)}` }).click();
		await control(page, 'Run').click();
	}
	return page.getByRole('dialog', { name: `Level ${String(LAST_LEVEL.number)} done!` });
}

/** The main button of a success panel that leads to the licence. */
export function licenceButton(panel: Locator): Locator {
	return panel.getByRole('button', { name: 'Get my robot driving licence' });
}

/** The panel of the licence. */
export function licencePanel(page: Page): Locator {
	return page.getByRole('dialog', { name: 'Your robot driving licence' });
}

/** Waits for the file that `act` downloads. */
export async function downloadFrom(page: Page, act: () => Promise<void>): Promise<Download> {
	const [download] = await Promise.all([page.waitForEvent('download'), act()]);
	return download;
}

/** A picture, its points as three numbers each: red, green and blue. */
export interface Picture {
	readonly width: number;
	readonly height: number;
	readonly colors: Uint8Array;
}

/** The picture that the one page of a file downloaded holds. */
export async function pictureOf(download: Download): Promise<Picture> {
	// Each byte as the character of its number, so that a place in the text is one in the file.
	const text = readFileSync(await download.path(), 'latin1');
	expect(text).toMatch(/^%PDF-/);
	expect(text.match(/\/Type \/Page /g)).toHaveLength(1);
	const [head = '', width, height, length] =
		/\/Width (\d+) \/Height (\d+).* \/Length (\d+) >>\nstream\n/.exec(text) ?? [];
	const start = text.indexOf(head) + head.length;
	const packed = Buffer.from(text.slice(start, start + Number(length)), 'latin1');
	return { width: Number(width), height: Number(height), colors: inflateSync(packed) };
}

/** The color of a point of a picture, its place given as parts of its width and of its height. */
export function colorAt({ width, height, colors }: Picture, x: number, y: number): number[] {
	const point = Math.floor(y * height) * width + Math.floor(x * width);
	return [...colors.subarray(3 * point, 3 * point + 3)];
}

/** The colors of the card. */
export const WHITE = [0xff, 0xff, 0xff];
export const INK = [0x22, 0x29, 0x35];

/** A part of the card, in the units of its drawing (`card-drawing.ts`). */
export interface Part {
	readonly left: number;
	readonly right: number;
	readonly top: number;
	readonly bottom: number;
}

/** How many points of a part of the card, unit by unit, have a color on the sheet of `picture`. */
export function countOf(
	picture: Picture,
	color: number[],
	{ left, right, top, bottom }: Part
): number {
	let count = 0;
	for (let y = top; y < bottom; y += 1) {
		for (let x = left; x < right; x += 1) {
			// The card, 960 units wide, is in the middle of a sheet of 1123 by 794, 62 under its top.
			const found = colorAt(picture, (x + 81.5) / 1123, (y + 62) / 794);
			if (found.every((part, index) => part === color[index])) count += 1;
		}
	}
	return count;
}

/** Passes the last level left, and opens the panel of the licence. */
export async function openLicence(page: Page): Promise<Locator> {
	await licenceButton(await completeTheGame(page)).click();
	const panel = licencePanel(page);
	await expect(panel).toBeVisible();
	return panel;
}

/** Downloads the licence of its panel, and reads its sheet. */
export async function downloadSheet(page: Page, panel: Locator): Promise<Picture> {
	const button = panel.getByRole('button', { name: 'Download my licence' });
	return pictureOf(await downloadFrom(page, () => button.click()));
}
