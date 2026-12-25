// The camera of the robot driving licence (see Robot driving licence in specs.md): it shows in the
// frame of the card, takes the photo, and is off as soon as it closes. The page draws what it sees,
// since a computer of the tests has none.
import type { Locator, Page } from '@playwright/test';
import {
	downloadSheet,
	HALVES,
	licencePanel,
	openLicence,
	photoFrame,
	toneAt
} from './licence-support.ts';
import { expect, hideTab, test } from './test-support.ts';

/** The camera of a page of these tests, which the page itself holds. */
interface TestCamera {
	/** Allows the camera, as the learner does when the browser asks. */
	allow: () => void;
	/** Refuses it, with the name of an error of the browser. */
	refuse: (name: string) => void;
	/** Whether each camera given so far is still on. */
	areOn: () => boolean[];
}

declare global {
	interface Window {
		testCamera: TestCamera;
	}
}

/** Gives the page a camera that sees `HALVES`, and that waits for the answer of the learner. */
async function plugCamera(page: Page): Promise<void> {
	await page.addInitScript((patches) => {
		/** What the camera sees, drawn again and again: a stream has a picture for each drawing. */
		function newStream(): MediaStream {
			const canvas = document.createElement('canvas');
			canvas.width = 1280;
			canvas.height = 720;
			const pen = canvas.getContext('2d');
			const stream = canvas.captureStream();
			setInterval(() => {
				for (const [left, top, width, height, color] of patches) {
					if (!pen) return;
					pen.fillStyle = color;
					pen.fillRect(left * 1280, top * 720, width * 1280, height * 720);
				}
			}, 50);
			return stream;
		}

		const tracks: MediaStreamTrack[] = [];
		let answer = Promise.withResolvers<MediaStream>();
		window.testCamera = {
			allow: () => {
				const stream = newStream();
				tracks.push(...stream.getTracks());
				answer.resolve(stream);
			},
			refuse: (name) => {
				answer.reject(new DOMException('no camera', name));
			},
			areOn: () => tracks.map(({ readyState }) => readyState === 'live')
		};
		// On its class: WebKit forgets what a script writes on `navigator.mediaDevices` itself.
		MediaDevices.prototype.getUserMedia = () => {
			answer = Promise.withResolvers();
			return answer.promise;
		};
	}, HALVES);
}

const allow = (page: Page) => page.evaluate(() => window.testCamera.allow());
const refuse = (page: Page, name: string) =>
	page.evaluate((error) => window.testCamera.refuse(error), name);
const camerasOn = (page: Page) => page.evaluate(() => window.testCamera.areOn());

function openButton(panel: Locator): Locator {
	return panel.getByRole('button', { name: 'Take a photo' });
}

function takeButton(panel: Locator): Locator {
	return panel.getByRole('button', { name: 'Take the photo' });
}

/** What the camera sees, on the card. */
function cameraView(panel: Locator): Locator {
	return panel.getByLabel('What your camera sees');
}

/** Opens the panel of the licence, then the camera, which the learner allows. */
async function openWithCamera(page: Page): Promise<Locator> {
	await plugCamera(page);
	const panel = await openLicence(page);
	await openButton(panel).click();
	await allow(page);
	await expect(takeButton(panel)).toBeEnabled();
	return panel;
}

test('The camera takes the photo of the licence with the keyboard alone, then turns off', async ({
	page
}) => {
	await plugCamera(page);
	const panel = await openLicence(page);
	await openButton(panel).press('Enter');
	await expect(
		panel.getByText('If your browser asks whether Stepwise can use the camera')
	).toBeVisible();
	await expect(takeButton(panel)).toBeFocused();
	await expect(takeButton(panel)).toBeDisabled();
	await allow(page);
	await expect(takeButton(panel)).toBeEnabled();
	await expect(panel.getByText('the photo is taken 3 seconds later')).toBeVisible();
	// The learner sees themselves as in a mirror.
	await expect(cameraView(panel)).toHaveCSS('transform', 'matrix(-1, 0, 0, 1, 0, 0)');

	await page.keyboard.press('Enter');
	await expect(panel.getByRole('button', { name: 'Look at the camera!' })).toBeVisible();
	await expect(panel.getByText('2', { exact: true })).toBeVisible();
	await expect(photoFrame(panel)).toBeVisible();
	await expect(cameraView(panel)).toHaveCount(0);
	expect(await camerasOn(page)).toEqual([false]);
	await expect(openButton(panel)).toBeFocused();

	// The right way round, as others see the learner: its dark half stays on the left.
	const sheet = await downloadSheet(page, panel);
	expect(toneAt(sheet, 0.25, 0.7)).toBe('ink');
	expect(toneAt(sheet, 0.75, 0.7)).toBe('paper');
});

test('Cancel, Escape and a click on the veil turn the camera off, and leave the panel open', async ({
	page
}) => {
	const panel = await openWithCamera(page);
	const leave = [
		() => panel.getByRole('button', { name: 'Cancel' }).click(),
		() => page.keyboard.press('Escape'),
		() => page.mouse.click(10, 300)
	];
	for (const [turn, act] of leave.entries()) {
		if (turn > 0) {
			await openButton(panel).click();
			await allow(page);
		}
		// Even as the seconds go by.
		await takeButton(panel).click();
		await expect(panel.getByRole('button', { name: 'Look at the camera!' })).toBeVisible();
		await act();
		await expect(cameraView(panel)).toHaveCount(0);
		await expect(openButton(panel)).toBeFocused();
		expect(await camerasOn(page)).toEqual(Array.from({ length: turn + 1 }, () => false));
	}
	await expect(photoFrame(panel)).toHaveCount(0);
	await page.keyboard.press('Escape');
	await expect(panel).toBeHidden();
});

test('A gesture that turns the camera off never closes the panel too, nor loses the photo', async ({
	page
}) => {
	const panel = await openWithCamera(page);
	await takeButton(panel).click();
	await expect(photoFrame(panel)).toBeVisible();
	const gestures = [
		() => panel.getByRole('button', { name: 'Cancel' }).dblclick(),
		async () => {
			// Held down: the second press is a repeat.
			await page.keyboard.down('Escape');
			await page.keyboard.down('Escape');
			await page.keyboard.up('Escape');
		},
		async () => {
			await panel.getByRole('button', { name: 'Cancel' }).focus();
			await page.keyboard.down('Enter');
			await page.keyboard.down('Enter');
			await page.keyboard.up('Enter');
		}
	];
	for (const gesture of gestures) {
		await openButton(panel).click();
		await allow(page);
		await expect(takeButton(panel)).toBeEnabled();
		await gesture();
		await expect(openButton(panel)).toBeVisible();
		await expect(photoFrame(panel)).toBeVisible();
		expect(await camerasOn(page)).not.toContain(true);
	}
	await page.keyboard.press('Escape');
	await expect(panel).toBeHidden();
});

test('Enter held down opens the camera, and takes no photo until it is pressed again', async ({
	page
}) => {
	await plugCamera(page);
	const panel = await openLicence(page);
	await openButton(panel).focus();
	await page.keyboard.down('Enter');
	await allow(page);
	await expect(takeButton(panel)).toBeEnabled();
	await expect(takeButton(panel)).toBeFocused();
	await page.keyboard.down('Enter');
	await page.keyboard.up('Enter');
	await expect(takeButton(panel)).toBeVisible();
	await page.keyboard.press('Enter');
	await expect(panel.getByRole('button', { name: 'Look at the camera!' })).toBeVisible();
});

test('A learner who writes their name goes on writing when the camera stops', async ({ page }) => {
	await plugCamera(page);
	const panel = await openLicence(page);
	await openButton(panel).click();
	const name = panel.getByRole('textbox', { name: 'Your name' });
	await name.pressSequentially('Ada');
	await refuse(page, 'NotReadableError');
	await expect(panel.getByText('The camera does not respond.')).toBeVisible();
	await page.keyboard.type(' Lovelace');
	await expect(name).toHaveValue('Ada Lovelace');
});

test('A tab that the learner leaves turns the camera off, and no photo is taken', async ({
	page
}) => {
	const panel = await openWithCamera(page);
	await takeButton(panel).click();
	await expect(panel.getByRole('button', { name: 'Look at the camera!' })).toBeVisible();
	await hideTab(page, true);
	expect(await camerasOn(page)).toEqual([false]);
	await hideTab(page, false);
	await expect(openButton(panel)).toBeVisible();
	await expect(photoFrame(panel)).toHaveCount(0);
});

test('A camera allowed once the panel is closed turns off at once', async ({ page }) => {
	await plugCamera(page);
	const panel = await openLicence(page);
	await openButton(panel).click();
	await expect(cameraView(panel)).toBeAttached();
	await page.keyboard.press('Escape');
	await expect(openButton(panel)).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(panel).toBeHidden();
	await allow(page);
	await expect.poll(() => camerasOn(page)).toEqual([false]);
});

test('A camera that does not show says why, until the learner tries again', async ({ page }) => {
	await plugCamera(page);
	const panel = await openLicence(page);
	const problems = [
		['NotFoundError', 'Stepwise cannot find a camera on this computer.'],
		['NotAllowedError', 'The camera is blocked.'],
		['NotReadableError', 'The camera does not respond.']
	] as const;
	for (const [error, text] of problems) {
		await openButton(panel).click();
		await refuse(page, error);
		await expect(panel.getByText(text)).toBeVisible();
		await expect(openButton(panel)).toBeFocused();
		await expect(panel.getByRole('button', { name: 'Download my licence' })).toBeVisible();
	}
	await openButton(panel).click();
	await expect(panel.getByText(problems[2][1])).toHaveCount(0);
});

test('A window too small for the screen turns the camera off, behind its message', async ({
	page
}) => {
	const panel = await openWithCamera(page);
	const { width, height } = page.viewportSize() ?? { width: 0, height: 0 };
	await page.setViewportSize({ width: 600, height: 400 });
	await expect(panel).toBeHidden();
	await expect.poll(() => camerasOn(page)).toEqual([false]);
	await page.setViewportSize({ width, height });
	await expect(licencePanel(page)).toBeVisible();
	await expect(openButton(panel)).toBeVisible();
});
