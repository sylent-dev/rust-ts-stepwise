// The music (see Music in specs.md), wired to the setting **Music**, to the screens and to the tab
// of the page. A test hears nothing: the page writes down each track that it starts, by the length
// of its file decoded, and when the audio context sleeps or wakes; the test watches which files
// the page loads.
import type { Locator, Page } from '@playwright/test';
import { codeOf, expect, openSandbox, test } from './test-support.ts';

/** What the page asked the Web Audio API for. */
interface HeardMusic {
	contexts: number;
	/** Each track started, in order. */
	started: {
		/** How long its file lasts, decoded, in seconds. */
		seconds: number;
		/** Whether it loops, and its loop from where to where in its file, in seconds. */
		loop: [boolean, number, number];
		/** Where in its file it starts, in seconds. */
		from: number;
	}[];
	/** How many tracks were stopped. */
	stopped: number;
	suspended: number;
	resumed: number;
}

declare global {
	interface Window {
		/**
		 * Written by the init script of this file, before the application loads. Every file of
		 * `tsconfig.json` sees it, those of the application too, which never write it.
		 */
		heardMusic?: HeardMusic;
	}
}

/** The length of the file of each track, decoded: one turn of its loop, then one second. */
const NEON_WORKSHOP = (64 * 4 * 60) / 118 + 1;
const ENGINES_IDLING = (64 * 4 * 60) / 120 + 1;

/** The files of the music that the page loaded, in order. */
let loaded: string[] = [];

test.beforeEach(async ({ page }) => {
	loaded = [];
	page.on('request', (request) => {
		const file = /([a-z-]+)[^/]*\.mp3$/.exec(request.url())?.[1];
		if (file) loaded.push(file);
	});
	// Every audio context of the page writes down what it is asked, before the application loads.
	await page.addInitScript(() => {
		const heard: HeardMusic = { contexts: 0, started: [], stopped: 0, suspended: 0, resumed: 0 };
		window.heardMusic = heard;
		class HeardContext extends AudioContext {
			constructor(options?: AudioContextOptions) {
				super(options);
				heard.contexts += 1;
			}

			override createBufferSource(): AudioBufferSourceNode {
				const source = super.createBufferSource();
				const start = source.start.bind(source);
				const stop = source.stop.bind(source);
				source.start = (when?: number, offset?: number, duration?: number) => {
					heard.started.push({
						seconds: source.buffer?.duration ?? 0,
						loop: [source.loop, source.loopStart, source.loopEnd],
						from: offset ?? 0
					});
					start(when, offset, duration);
				};
				source.stop = (when?: number) => {
					heard.stopped += 1;
					stop(when);
				};
				return source;
			}

			override suspend(): Promise<void> {
				heard.suspended += 1;
				return super.suspend();
			}

			override resume(): Promise<void> {
				heard.resumed += 1;
				return super.resume();
			}
		}
		window.AudioContext = HeardContext;
	});
});

/** What the page has asked for so far. */
async function heardIn(page: Page): Promise<HeardMusic> {
	return page.evaluate(() => {
		const { heardMusic } = window;
		if (!heardMusic) throw new Error('the init script of the test wrote nothing');
		return structuredClone(heardMusic);
	});
}

/** The tracks started so far, by the length of their file, rounded to the second. */
async function tracksStarted(page: Page): Promise<number[]> {
	return (await heardIn(page)).started.map(({ seconds }) => Math.round(seconds));
}

/** Chooses a value of **Music** in the panel of the settings, then closes it. */
async function turnMusic(page: Page, value: 'On' | 'Off'): Promise<void> {
	await page.getByRole('button', { name: 'Settings' }).click();
	await page.getByRole('radiogroup', { name: 'Music' }).getByRole('radio', { name: value }).click();
	await page.keyboard.press('Escape');
}

/**
 * Opens `address` in a browser that has kept the music on: written before the application starts,
 * in place of nothing, so that what the page saves later stays.
 */
async function openWithMusic(page: Page, address: string): Promise<void> {
	await page.addInitScript(() => {
		if (localStorage.getItem('stepwise.settings') !== null) return;
		localStorage.setItem('stepwise.settings', JSON.stringify({ music: true, version: 1 }));
	});
	await page.goto(address);
}

/** The panel of the home screen, which names the level chosen. */
function homePanel(page: Page): Locator {
	return page.getByRole('complementary');
}

/**
 * Makes each page say that the learner hasn't pressed anything on it yet, until a click or a key:
 * the browsers of Playwright say that a page has been pressed as soon as it opens, and its Firefox
 * that a page may always play, where a browser lets a page play only after a press.
 */
async function unpressed(page: Page): Promise<void> {
	await page.addInitScript(() => {
		let pressed = false;
		const press = () => {
			pressed = true;
		};
		window.addEventListener('pointerdown', press, true);
		window.addEventListener('keydown', press, true);
		Object.defineProperty(navigator, 'userActivation', {
			get: () => ({ hasBeenActive: pressed, isActive: pressed })
		});
		// Firefox alone says it.
		if ('getAutoplayPolicy' in navigator) {
			Object.defineProperty(navigator, 'getAutoplayPolicy', {
				value: () => (pressed ? 'allowed' : 'disallowed')
			});
		}
	});
}

/** Hides the tab of the page, or shows it, as the browser says when another tab comes in front. */
async function hideTab(page: Page, hidden: boolean): Promise<void> {
	await page.evaluate((hidden) => {
		Object.defineProperty(document, 'hidden', { configurable: true, get: () => hidden });
		Object.defineProperty(document, 'visibilityState', {
			configurable: true,
			get: () => (hidden ? 'hidden' : 'visible')
		});
		document.dispatchEvent(new Event('visibilitychange'));
	}, hidden);
}

test('the music stays off at first: no file loads, no audio of the system', async ({ page }) => {
	await openSandbox(page);
	await codeOf(page).click();
	expect(loaded).toEqual([]);
	expect((await heardIn(page)).contexts).toBe(0);
});

test('Music turned on plays Engines idling in the sandbox, one turn in a loop', async ({
	page
}) => {
	await openSandbox(page);
	await turnMusic(page, 'On');
	await expect.poll(() => tracksStarted(page)).toEqual([Math.round(ENGINES_IDLING)]);
	const [track] = (await heardIn(page)).started;
	expect(track?.seconds).toBeCloseTo(ENGINES_IDLING, 1);
	expect(track?.loop).toEqual([true, 0.5, 0.5 + 128]);
	expect(track?.from).toBe(0);
	expect(loaded).toEqual(['engines-idling']);

	await turnMusic(page, 'Off');
	await expect.poll(async () => (await heardIn(page)).stopped).toBe(1);
});

test('the music saved on waits for a first press, then follows the screens', async ({ page }) => {
	await unpressed(page);
	await openWithMusic(page, 'levels');
	// The file loads at once, but nothing plays before a press.
	await expect.poll(() => loaded).toEqual(['neon-workshop']);
	expect((await heardIn(page)).contexts).toBe(0);

	await homePanel(page).getByRole('heading').first().click();
	await expect.poll(() => tracksStarted(page)).toEqual([Math.round(NEON_WORKSHOP)]);

	// From the home screen to a level, one track fades into the other.
	await homePanel(page).getByRole('button', { name: 'Play' }).click();
	await expect(page).toHaveURL(/\/levels\/1$/);
	await expect
		.poll(() => tracksStarted(page))
		.toEqual([Math.round(NEON_WORKSHOP), Math.round(ENGINES_IDLING)]);
	expect((await heardIn(page)).stopped).toBe(1);

	// Back on the home screen, Neon workshop starts again from its beginning.
	await page.getByTitle('All levels').click();
	await expect(page).toHaveURL(/\/levels$/);
	await expect
		.poll(() => tracksStarted(page))
		.toEqual([Math.round(NEON_WORKSHOP), Math.round(ENGINES_IDLING), Math.round(NEON_WORKSHOP)]);
	const heard = await heardIn(page);
	expect(heard.started.map(({ from }) => from)).toEqual([0, 0, 0]);
	expect(heard.stopped).toBe(2);
	expect(heard.contexts).toBe(1);
	// Each file loaded once.
	expect(loaded).toEqual(['neon-workshop', 'engines-idling']);
});

test('the tab hidden, the music fades out and sleeps, then goes on where it stopped', async ({
	page
}) => {
	await openSandbox(page);
	await turnMusic(page, 'On');
	await expect.poll(() => tracksStarted(page)).toHaveLength(1);

	await hideTab(page, true);
	await expect.poll(async () => (await heardIn(page)).suspended).toBe(1);
	const asleep = await heardIn(page);

	await hideTab(page, false);
	await expect.poll(async () => (await heardIn(page)).resumed).toBe(asleep.resumed + 1);
	// The same track goes on: none started again, none stopped.
	expect((await heardIn(page)).started).toHaveLength(1);
	expect((await heardIn(page)).stopped).toBe(0);
});

test('the manual in its own tab is read in silence', async ({ page }) => {
	await openWithMusic(page, 'manual');
	await page.getByRole('heading', { level: 1 }).click();
	await page.waitForTimeout(500);
	expect(loaded).toEqual([]);
	expect((await heardIn(page)).contexts).toBe(0);
});

test('Music turned off in another tab fades out the music here', async ({ page }) => {
	await openSandbox(page);
	await turnMusic(page, 'On');
	await expect.poll(() => tracksStarted(page)).toHaveLength(1);

	const other = await page.context().newPage();
	await openSandbox(other);
	await turnMusic(other, 'Off');
	await expect.poll(async () => (await heardIn(page)).stopped).toBe(1);
});
