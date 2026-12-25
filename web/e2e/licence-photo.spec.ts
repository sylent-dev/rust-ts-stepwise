// The photo of the robot driving licence (see Robot driving licence in specs.md): chosen, placed in
// its frame, drawn as a manga in the browser, and forgotten with the panel. What the card shows is
// read from the file downloaded, whose drawing is the same.
import type { Locator, Page } from '@playwright/test';
import {
	countOf,
	downloadFrom,
	downloadSheet,
	INK,
	licenceButton,
	licencePanel,
	openLicence,
	type Part,
	passLastLevel,
	type Picture,
	pictureOf,
	WHITE
} from './licence-support.ts';
import { control, expect, test } from './test-support.ts';

/** A place of a small drawing, in parts of its width and of its height, and its color. */
type Patch = readonly [left: number, top: number, width: number, height: number, color: string];

/** A dark band along the top of a photo, a dark half on its left, a light one on its right. */
const HALVES: readonly Patch[] = [
	[0, 0, 1, 0.2, '#400000'],
	[0, 0.2, 0.5, 0.8, '#400000'],
	[0.5, 0.2, 0.5, 0.8, '#ffffa0']
];

/** The photo that a page draws, twice as wide as high: the bytes of its file. */
async function photoOf(page: Page, patches: readonly Patch[], type: string): Promise<Buffer> {
	const address = await page.evaluate(
		([places, kind]) => {
			const canvas = document.createElement('canvas');
			canvas.width = 600;
			canvas.height = 300;
			const pen = canvas.getContext('2d');
			for (const [left, top, width, height, color] of places) {
				if (!pen) break;
				pen.fillStyle = color;
				pen.fillRect(left * 600, top * 300, width * 600, height * 300);
			}
			return canvas.toDataURL(kind);
		},
		[patches, type] as const
	);
	return Buffer.from(address.slice(address.indexOf(',') + 1), 'base64');
}

/** Gives the panel a file, as the window of the system that opens on a click does. */
async function chooseFile(page: Page, button: Locator, buffer: Buffer, name = 'me.png') {
	const [chooser] = await Promise.all([page.waitForEvent('filechooser'), button.click()]);
	await chooser.setFiles({ name, mimeType: '', buffer });
}

function chooseButton(panel: Locator): Locator {
	return panel.getByRole('button', { name: 'Choose a photo' });
}

/** The photo on the card, which moves. */
function photoFrame(panel: Locator): Locator {
	return panel.getByRole('application', { name: 'Your photo: move it with the arrow keys' });
}

/** Opens the panel of the licence, and gives it the photo of `HALVES`. */
async function openWithPhoto(page: Page): Promise<Locator> {
	const panel = await openLicence(page);
	await chooseFile(page, chooseButton(panel), await photoOf(page, HALVES, 'image/png'));
	await expect(photoFrame(panel)).toBeVisible();
	return panel;
}

/** The frame of the photo on the card, in the units of its drawing, without its line. */
const FRAME = { left: 44, right: 268, top: 146, bottom: 436 };

/** A small square of the frame, whose middle is at parts of its width and of its height. */
function squareAt(x: number, y: number): Part {
	const left = Math.round(FRAME.left + x * (FRAME.right - FRAME.left));
	const top = Math.round(FRAME.top + y * (FRAME.bottom - FRAME.top));
	return { left: left - 4, right: left + 4, top: top - 4, bottom: top + 4 };
}

/** What a small square of the frame holds: ink alone, paper alone, or both. */
function toneAt(sheet: Picture, x: number, y: number): 'ink' | 'paper' | 'mixed' {
	const square = squareAt(x, y);
	if (countOf(sheet, INK, square) === 64) return 'ink';
	return countOf(sheet, WHITE, square) === 64 ? 'paper' : 'mixed';
}

test('A photo is drawn as a manga on the card, in ink alone, and is never sent nor saved', async ({
	page
}) => {
	const panel = await openLicence(page);
	const sent: string[] = [];
	page.on('request', (request) => {
		if (request.method() !== 'GET' || request.postData() !== null) sent.push(request.url());
	});
	await chooseFile(page, chooseButton(panel), await photoOf(page, HALVES, 'image/png'));
	await expect(panel.getByText('It is drawn as a manga on this computer')).toBeVisible();

	// Downloaded at once: the file waits for the manga, and has none of the colors of the photo.
	const sheet = await downloadSheet(page, panel);
	expect(toneAt(sheet, 0.5, 0.08)).toBe('ink');
	expect(toneAt(sheet, 0.25, 0.7)).toBe('ink');
	expect(toneAt(sheet, 0.75, 0.7)).toBe('paper');
	expect(countOf(sheet, [0x40, 0, 0], FRAME)).toBe(0);
	expect(countOf(sheet, [0xff, 0xff, 0xa0], FRAME)).toBe(0);

	expect(sent).toEqual([]);
	const saved = await page.evaluate(() => JSON.stringify(localStorage));
	expect(saved).not.toMatch(/data:|photo/);
});

test('The file asked for just before the panel closes still has the photo', async ({ page }) => {
	const panel = await openWithPhoto(page);
	const download = await downloadFrom(page, async () => {
		await panel.getByRole('button', { name: 'Download my licence' }).click();
		await page.keyboard.press('Escape');
		await expect(panel).toBeHidden();
	});
	const sheet = await pictureOf(download);
	expect(toneAt(sheet, 0.25, 0.7)).toBe('ink');
	expect(toneAt(sheet, 0.75, 0.7)).toBe('paper');
});

test('Closed, the panel forgets the photo, and keeps the name', async ({ page }) => {
	const success = await passLastLevel(page);
	await licenceButton(success).click();
	const panel = licencePanel(page);
	const name = panel.getByRole('textbox', { name: 'Your name' });
	await name.fill('Zoé');
	await chooseFile(page, chooseButton(panel), await photoOf(page, HALVES, 'image/png'));
	await expect(photoFrame(panel)).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(panel).toBeHidden();

	await control(page, 'Run').click();
	await licenceButton(success).click();
	await expect(name).toHaveValue('Zoé');
	await expect(chooseButton(panel)).toBeVisible();
	await expect(photoFrame(panel)).toHaveCount(0);
});

test('The photo follows the pointer, up to its sides, and is enlarged by the slider', async ({
	page
}) => {
	const panel = await openWithPhoto(page);
	const box = await photoFrame(panel).boundingBox();
	if (!box) throw new Error('the frame has no box');
	const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
	const dragTo = async (toX: number, toY: number) => {
		await page.mouse.move(x, y);
		await page.mouse.down();
		await page.mouse.move(toX, toY, { steps: 4 });
		// A second finger on the photo, far from the first: it moves nothing.
		const second = { isPrimary: false, pointerId: 99, clientX: 0, clientY: 0 };
		await photoFrame(panel).dispatchEvent('pointermove', second);
		await page.mouse.up();
	};

	// A quarter of the frame to the left: its light half comes to the middle, its dark one stays.
	await dragTo(x - box.width / 4, y);
	const moved = await downloadSheet(page, panel);
	expect(toneAt(moved, 0.1, 0.7)).toBe('ink');
	expect(toneAt(moved, 0.4, 0.7)).toBe('paper');

	// Far to the right, out of the panel: the dark side alone, and no empty place beside it.
	await dragTo(x + 700, y);
	const side = await downloadSheet(page, panel);
	expect(toneAt(side, 0.05, 0.7)).toBe('ink');
	expect(toneAt(side, 0.95, 0.7)).toBe('ink');
	await expect(panel).toBeVisible();
	// The texts that the pointer crossed aren't selected.
	expect(await page.evaluate(() => getSelection()?.toString())).toBe('');

	// Back to its middle, then enlarged: the band along its top goes out of the frame.
	await panel.getByRole('button', { name: 'Remove' }).click();
	await chooseFile(page, chooseButton(panel), await photoOf(page, HALVES, 'image/png'));
	await panel.getByRole('slider', { name: 'Zoom' }).fill('4');
	const enlarged = await downloadSheet(page, panel);
	expect(toneAt(enlarged, 0.75, 0.08)).toBe('paper');
	expect(toneAt(enlarged, 0.25, 0.08)).toBe('ink');
});

test('The keyboard alone chooses, moves and removes the photo', async ({ page }) => {
	const panel = await openLicence(page);
	const photo = await photoOf(page, HALVES, 'image/png');
	await page.keyboard.press('Tab');
	await expect(chooseButton(panel)).toBeFocused();
	const [chooser] = await Promise.all([
		page.waitForEvent('filechooser'),
		page.keyboard.press('Enter')
	]);
	await chooser.setFiles({ name: 'me.png', mimeType: '', buffer: photo });
	const change = panel.getByRole('button', { name: 'Change' });
	await expect(change).toBeFocused();

	// Before the name, as on the card.
	await page.keyboard.press('Shift+Tab');
	await page.keyboard.press('Shift+Tab');
	await expect(photoFrame(panel)).toBeFocused();
	for (let press = 0; press < 15; press += 1) await page.keyboard.press('ArrowLeft');
	const moved = await downloadSheet(page, panel);
	expect(toneAt(moved, 0.1, 0.7)).toBe('ink');
	expect(toneAt(moved, 0.4, 0.7)).toBe('paper');

	await panel.getByRole('button', { name: 'Remove' }).press('Enter');
	await expect(chooseButton(panel)).toBeFocused();
	await expect(photoFrame(panel)).toHaveCount(0);
});

test('A file that is not a photo says so, and leaves the one before; to choose none closes nothing', async ({
	page
}) => {
	const panel = await openLicence(page);
	const message = panel.getByText('Stepwise cannot open this file.');
	const text = Buffer.from('forward()\n');
	await chooseFile(page, chooseButton(panel), text, 'code.txt');
	await expect(message).toBeVisible();
	await expect(photoFrame(panel)).toHaveCount(0);

	await chooseFile(page, chooseButton(panel), await photoOf(page, HALVES, 'image/png'));
	await expect(photoFrame(panel)).toBeVisible();
	await expect(message).toHaveCount(0);

	await chooseFile(page, panel.getByRole('button', { name: 'Change' }), text, 'me.png');
	await expect(message).toBeVisible();
	await expect(photoFrame(panel)).toBeVisible();

	// The window of the system closed without a file: the browser says so on the field.
	await panel
		.locator('input[type=file]')
		.evaluate((field) => field.dispatchEvent(new Event('cancel', { bubbles: true })));
	await expect(licencePanel(page)).toBeVisible();
});

/** A JPEG that says, as a phone does, that it was taken on its side: a quarter turn to the right. */
function onItsSide(jpeg: Buffer): Buffer {
	const orientation = [0x01, 0x12, 0, 3, 0, 0, 0, 1, 0, 6, 0, 0];
	const tiff = [0x4d, 0x4d, 0, 0x2a, 0, 0, 0, 8, 0, 1, ...orientation, 0, 0, 0, 0];
	const exif = [...Buffer.from('Exif\0\0', 'latin1'), ...tiff];
	const segment = Buffer.from([0xff, 0xe1, 0, exif.length + 2, ...exif]);
	return Buffer.concat([jpeg.subarray(0, 2), segment, jpeg.subarray(2)]);
}

test('A photo taken with a phone on its side stands upright', async ({ page }) => {
	const panel = await openLicence(page);
	// The left of the picture is the top of what the phone saw.
	const patches: readonly Patch[] = [
		[0, 0, 0.5, 1, '#000000'],
		[0.5, 0, 0.5, 1, '#ffffff']
	];
	const photo = onItsSide(await photoOf(page, patches, 'image/jpeg'));
	await chooseFile(page, chooseButton(panel), photo, 'me.jpg');
	const sheet = await downloadSheet(page, panel);
	for (const x of [0.2, 0.8]) {
		expect(toneAt(sheet, x, 0.1)).toBe('ink');
		expect(toneAt(sheet, x, 0.9)).toBe('paper');
	}
});
