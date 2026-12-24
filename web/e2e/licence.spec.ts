// The robot driving licence (see Robot driving licence in specs.md): earned once every level is
// done, opened by the success panel of the level that completes them and of the last one, named by
// the learner, and downloaded as a PDF of one page, made in the browser.
import { readFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';
import type { Download, Locator, Page } from '@playwright/test';
import {
	codeOf,
	control,
	expect,
	LAST_LEVEL,
	LEVELS,
	levelsDone,
	openLevelWith,
	saveCode,
	saveProgress,
	solution,
	test,
	writeCode
} from './test-support.ts';

/** Level 2, of one map, a level like another. */
const OTHER_LEVEL = { number: 2, name: 'around-the-corner' };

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
async function completeTheGame(page: Page): Promise<Locator> {
	await openLastLeft(page, OTHER_LEVEL);
	await writeCode(page, solution(OTHER_LEVEL.name));
	await control(page, 'Run').click();
	const panel = page.getByRole('dialog', { name: 'Level 2 done!' });
	await expect(panel).toBeVisible();
	return panel;
}

/** The main button of a success panel that leads to the licence. */
function licenceButton(panel: Locator): Locator {
	return panel.getByRole('button', { name: 'Get my robot driving licence' });
}

/** The panel of the licence. */
function licencePanel(page: Page): Locator {
	return page.getByRole('dialog', { name: 'Your robot driving licence' });
}

/** The field of the name. */
function nameField(panel: Locator): Locator {
	return panel.getByRole('textbox', { name: 'Your name' });
}

/** The licence as the browser keeps it. */
async function savedLicence(page: Page): Promise<unknown> {
	return page.evaluate(
		() => JSON.parse(localStorage.getItem('stepwise.licence') ?? 'null') as unknown
	);
}

/** Waits for the file that `act` downloads. */
async function downloadFrom(page: Page, act: () => Promise<void>): Promise<Download> {
	const [download] = await Promise.all([page.waitForEvent('download'), act()]);
	return download;
}

/** A picture, its points as three numbers each: red, green and blue. */
interface Picture {
	readonly width: number;
	readonly height: number;
	readonly colors: Uint8Array;
}

/** The picture that the one page of a file downloaded holds. */
async function pictureOf(download: Download): Promise<Picture> {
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
function colorAt({ width, height, colors }: Picture, x: number, y: number): number[] {
	const point = Math.floor(y * height) * width + Math.floor(x * width);
	return [...colors.subarray(3 * point, 3 * point + 3)];
}

/** The colors of the card. */
const WHITE = [0xff, 0xff, 0xff];
const INK = [0x22, 0x29, 0x35];
const DOTS = [0x98, 0xa3, 0xb2];

/** A part of the card, in the units of its drawing (`card-drawing.ts`). */
interface Part {
	readonly left: number;
	readonly right: number;
	readonly top: number;
	readonly bottom: number;
}

/** How many points of a part of the card, unit by unit, have a color on the sheet of `picture`. */
function countOf(picture: Picture, color: number[], { left, right, top, bottom }: Part): number {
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

test('The level that completes the game leads to the licence, which the learner names and downloads', async ({
	page
}) => {
	const success = await completeTheGame(page);
	await expect(licenceButton(success)).toBeFocused();
	await expect(success.getByRole('button', { name: /^Next level/ })).toHaveCount(0);
	await expect(success.getByRole('link', { name: 'All levels' })).toBeVisible();
	await page.keyboard.press('Enter');

	const panel = licencePanel(page);
	await expect(panel).toBeVisible();
	await expect(success).toBeHidden();
	await expect(
		panel.getByRole('img', {
			name: /^Preview of your licence: earned on .+, \d+ levels completed$/
		})
	).toBeVisible();
	await expect(nameField(panel)).toBeFocused();
	await page.keyboard.type('Zoé Moreau');
	await expect(panel.getByRole('button', { name: 'Not now' })).toBeVisible();

	// Enter in the field downloads, and the panel stays open.
	const download = await downloadFrom(page, () => page.keyboard.press('Enter'));
	expect(download.suggestedFilename()).toBe('stepwise-robot-licence.pdf');
	await expect(panel.getByRole('button', { name: 'Not now' })).toHaveCount(0);
	expect(await savedLicence(page)).toMatchObject({ levels: LEVELS.length, name: 'Zoé Moreau' });

	await panel.getByRole('button', { name: 'Close' }).click();
	await expect(panel).toBeHidden();
	await expect(codeOf(page)).toBeFocused();
});

test('The file is one sheet at 300 dots per inch: the paint of the floor, the card and its ribbon', async ({
	page
}) => {
	await licenceButton(await completeTheGame(page)).click();
	const button = licencePanel(page).getByRole('button', { name: 'Download my licence' });
	const picture = await pictureOf(await downloadFrom(page, () => button.click()));
	// An A4 page is 11.69 inches wide.
	expect(Math.round(picture.width / 11.69)).toBe(300);
	expect(picture.width / picture.height).toBeCloseTo(Math.SQRT2, 2);

	const yellow = [0xff, 0xb3, 0x00];
	expect(colorAt(picture, 0.02, 0.44)).toEqual(yellow);
	// The band of the title, the card under its texts, then the ribbon, near the corner.
	expect(colorAt(picture, 0.75, 0.15)).toEqual(INK);
	expect(colorAt(picture, 0.9, 0.55)).toEqual(WHITE);
	expect(colorAt(picture, 0.918, 0.67)).toEqual(yellow);
});

test('Without a name, the sheet has a dotted line to write it on; a long name is smaller, never cut', async ({
	page
}) => {
	await licenceButton(await completeTheGame(page)).click();
	const panel = licencePanel(page);
	const button = panel.getByRole('button', { name: 'Download my licence' });
	// The place of the name, the line under it, then the margin of the card on its right.
	const place = { left: 312, right: 896, top: 156, bottom: 210 };
	const line = { ...place, top: 213, bottom: 216 };
	const margin = { ...place, left: 920, right: 956, bottom: 230 };

	const unnamed = await pictureOf(await downloadFrom(page, () => button.click()));
	expect(countOf(unnamed, WHITE, place)).toBe(584 * 54);
	expect(countOf(unnamed, DOTS, line)).toBeGreaterThan(100);

	await nameField(panel).fill('W'.repeat(40));
	const named = await pictureOf(await downloadFrom(page, () => button.click()));
	expect(countOf(named, DOTS, line)).toBe(0);
	// Its last letter is there, and the margin stays white.
	expect(countOf(named, INK, { ...place, left: 880 })).toBeGreaterThan(0);
	expect(countOf(named, WHITE, margin)).toBe(36 * 74);
});

test('The last level leads to the licence each time, another level done again to the next one', async ({
	page
}) => {
	await openLastLeft(page, LAST_LEVEL, true);
	await writeCode(page, solution(LAST_LEVEL.name));
	for (const map of [1, 2, 3]) {
		await page.getByRole('tab', { name: `Map ${String(map)}` }).click();
		await control(page, 'Run').click();
	}
	const success = page.getByRole('dialog', { name: `Level ${String(LAST_LEVEL.number)} done!` });
	await licenceButton(success).click();
	await expect(licencePanel(page)).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(licencePanel(page)).toBeHidden();

	await openLevelWith(page, OTHER_LEVEL.number, {});
	await writeCode(page, solution(OTHER_LEVEL.name));
	await control(page, 'Run').click();
	const other = page.getByRole('dialog', { name: 'Level 2 done!' });
	await expect(other.getByRole('button', { name: /^Next level: 3\./ })).toBeVisible();
	await expect(licenceButton(other)).toHaveCount(0);
});

test('A learner who had done every level earns the licence on the home screen, and Clear all progress takes it', async ({
	page
}) => {
	await page.goto('');
	await saveProgress(page, levelsDone(LEVELS));
	expect(await savedLicence(page)).toBeNull();
	await page.goto('levels');
	await expect.poll(() => savedLicence(page)).toMatchObject({ levels: LEVELS.length, name: '' });

	await page.getByRole('button', { name: 'Settings' }).click();
	const clear = page.getByRole('button', { name: 'Clear all progress' });
	await clear.hover();
	await expect(clear).toHaveCSS('cursor', 'pointer', { timeout: 3_000 });
	await clear.click();
	await expect(page.getByRole('button', { name: 'Progress cleared' })).toBeVisible();
	expect(await savedLicence(page)).toBeNull();
});

test('The licence closes when another tab clears the progress', async ({ page, context }) => {
	await licenceButton(await completeTheGame(page)).click();
	await expect(licencePanel(page)).toBeVisible();
	const other = await context.newPage();
	await other.goto('');
	await other.evaluate(() => {
		for (const name of ['progress', 'code', 'licence']) localStorage.removeItem(`stepwise.${name}`);
	});
	await expect(licencePanel(page)).toBeHidden();
});

test('In French, the panel and the name of the file are in French', async ({ page }) => {
	await page.goto('');
	await page.evaluate(() => {
		const settings = { language: 'fr', speed: 'instant', version: 1 };
		localStorage.setItem('stepwise.settings', JSON.stringify(settings));
	});
	const others = LEVELS.filter((name) => name !== OTHER_LEVEL.name);
	await saveProgress(page, levelsDone(others));
	await saveCode(page, { [OTHER_LEVEL.name]: solution(OTHER_LEVEL.name) });
	await page.goto(`levels/${String(OTHER_LEVEL.number)}`);
	await page.getByRole('button', { name: 'Exécuter', exact: true }).click();
	await page.getByRole('button', { name: 'Obtenir mon permis de conduire un robot' }).click();
	const panel = page.getByRole('dialog', { name: 'Ton permis de conduire un robot' });
	const button = panel.getByRole('button', { name: 'Télécharger mon permis' });
	const download = await downloadFrom(page, () => button.click());
	expect(download.suggestedFilename()).toBe('stepwise-permis-robot.pdf');
	await expect(panel.getByRole('button', { name: 'Fermer' })).toBeVisible();
});
