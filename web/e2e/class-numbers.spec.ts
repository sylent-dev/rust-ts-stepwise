// The page of the numbers of the class, at /journal/class (see Numbers of the class in specs.md): the
// files of the journals given to it, chosen or dropped, why some are left out, the inspection that
// shows the class its numbers, its film and its last words, then the table of the levels. How the
// numbers are counted is in class-points.spec.ts and level-numbers.spec.ts.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import type { Locator, Page } from '@playwright/test';
import { type ClassFile, fileOf, journalFile } from './class-support.ts';
import { codeOf, downloadFrom, expect, test } from './test-support.ts';

// The garage is drawn without a graphics card here: the screen of WebKit, twice as fine as the others,
// would ask for four times as many pixels, and the film would last more than twenty seconds in the CI.
test.use({ deviceScaleFactor: 1 });

/** What the card says. */
function cardOf(page: Page): Locator {
	return page.getByRole('main').getByRole('status');
}

function button(page: Page, name: string): Locator {
	return page.getByRole('button', { name, exact: true });
}

/** The row of a level in the table, by its title. */
function rowOf(page: Page, title: string): Locator {
	return page.getByRole('row').filter({ has: page.getByRole('rowheader', { name: title }) });
}

/** Chooses files with the button `name` of the card. */
async function choose(page: Page, name: string, files: readonly ClassFile[]): Promise<void> {
	const chooser = page.waitForEvent('filechooser');
	await button(page, name).click();
	await (await chooser).setFiles([...files]);
}

/** Holds files over the window, then lets go of them: what a browser does of files dropped. */
async function drag(
	page: Page,
	kind: 'dragover' | 'dragleave' | 'drop',
	files: readonly ClassFile[]
): Promise<void> {
	const given = files.map(({ name, buffer }) => ({ name, text: buffer.toString() }));
	const dataTransfer = await page.evaluateHandle((all) => {
		const transfer = new DataTransfer();
		for (const { name, text } of all) transfer.items.add(new File([text], name));
		return transfer;
	}, given);
	await page.getByRole('contentinfo').dispatchEvent(kind, { dataTransfer });
}

/** Four learners: a first level that they all finish, a second that stops two of them. */
function smallClass(): Promise<ClassFile[]> {
	const first = { level: 'first-steps', programs: 2, error: 'bump', done: true } as const;
	const second = { level: 'sunny-square', programs: 9, error: 'expected-colon' } as const;
	return Promise.all([
		journalFile(1, [first, { ...second, done: true, hint: true }]),
		journalFile(2, [first, { ...second, done: true }]),
		journalFile(3, [first, { ...second, done: false, hint: true }]),
		journalFile(4, [
			{ ...first, programs: 4 },
			{ ...second, done: false },
			{ ...first, level: 'two-sunny-squares' }
		])
	]);
}

/** The page with the files of the small class read. */
async function openClass(page: Page): Promise<void> {
	await page.goto('journal/class');
	await choose(page, 'Choose the files', await smallClass());
	await expect(button(page, 'Start')).toBeFocused();
}

/** Starts the inspection, its film left for the first point. */
async function startInspection(page: Page): Promise<void> {
	await button(page, 'Start').click();
	await button(page, 'Skip the video').click();
	await expect(button(page, 'Inspect')).toBeFocused();
}

/** What the garage shows, as a short text that changes with any of its pixels. */
async function pictureOf(page: Page): Promise<string> {
	const canvas = page.locator('canvas');
	const picture = await canvas.evaluate((drawn: HTMLCanvasElement) => drawn.toDataURL());
	return createHash('sha256').update(picture).digest('hex');
}

/**
 * How many pixels of the garage have the amber of the engine, which only shows once the robot is in
 * front of the wall, its hood open.
 */
function enginePixels(page: Page): Promise<number> {
	return page.locator('canvas').evaluate((drawn: HTMLCanvasElement) => {
		// Read from a copy: the browser would rather be told of a canvas that is read.
		const copy = new OffscreenCanvas(drawn.width, drawn.height);
		const context = copy.getContext('2d', { willReadFrequently: true });
		if (!context) throw new Error('A canvas can be copied.');
		context.drawImage(drawn, 0, 0);
		const { data } = context.getImageData(0, 0, copy.width, copy.height);
		let count = 0;
		for (let at = 0; at < data.length; at += 4) {
			if (data[at] === 0xff && data[at + 1] === 0xb3 && data[at + 2] === 0) count += 1;
		}
		return count;
	});
}

/** The points of the small class, as its cards say them: the clue, the number, the answer. */
const POINTS = [
	['Engine', '48', 'programs run'],
	['Gearbox', '192', 'steps run'],
	['Tracks', '96', 'cells walked'],
	['Headlights', '2', 'hints asked for'],
	['Maintenance book', '0', 'visits to the manual'],
	['Brakes', '0', 'programs stopped early'],
	['Bumper', '7', 'walls bumped into'],
	['Hardest level', '36', 'Sunny square'],
	['Most frequent breakdown', '32', 'SyntaxError']
] as const;

/** What the card says of a point, from 1, its answer once inspected. */
function pointText(point: number, inspected: boolean): RegExp {
	const [clue, number, answer] = POINTS[point - 1] ?? [];
	const said = [`Point ${point} of 9`, clue, number, ...(inspected ? [answer] : [])];
	return new RegExp(String.raw`^\s*${said.join(String.raw`\s*`)}\s*$`);
}

test('The inspection shows each number, then what it counts, the report and the last words', async ({
	page
}) => {
	// The film and the moves of the card have their own tests.
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await openClass(page);
	const foot = async () => {
		const box = await page.getByRole('main').getByRole('button').boundingBox();
		return box && Math.round(box.y + box.height);
	};
	const atStart = await foot();
	expect(await enginePixels(page)).toBe(0);
	await page.keyboard.press('Enter');
	for (let point = 1; point <= POINTS.length; point += 1) {
		await expect(cardOf(page)).toHaveText(pointText(point, false));
		if (point === 1) expect(await enginePixels(page)).toBeGreaterThan(1000);
		await button(page, 'Inspect').click();
		await expect(cardOf(page)).toHaveText(pointText(point, true));
		expect(await foot()).toBe(atStart);
		await button(page, point < POINTS.length ? 'Next point' : 'See the report').click();
	}

	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Inspection report');
	await expect(cardOf(page).getByRole('term')).toHaveText([
		...POINTS.slice(0, 7).map(([, , answer]) => answer),
		'Hardest level',
		'Most frequent breakdown'
	]);
	await expect(cardOf(page).getByRole('definition')).toHaveText([
		...POINTS.slice(0, 7).map(([, number]) => number),
		'Sunny square',
		'SyntaxError'
	]);
	await button(page, 'End the inspection').click();
	await expect(cardOf(page)).toHaveText('Thank you all for your attention!');
	await button(page, 'Thank you!').click();
	await expect(cardOf(page)).toHaveText('Next time, take better care of me!');
	await button(page, 'We promise!').click();
	await expect(cardOf(page)).toHaveText('See you soon!');
	await expect(page.getByRole('main').getByRole('button')).toHaveCount(0);
	expect(await enginePixels(page)).toBe(0);

	await button(page, 'Replay from the start').click();
	await expect(cardOf(page)).toHaveText(pointText(1, false));
	await expect(button(page, 'Inspect')).toBeFocused();
});

test('The film plays once the card has gone, then brings the first point', async ({ page }) => {
	// It plays to its end, more slowly where an image takes long to draw.
	test.slow();
	await openClass(page);
	const closed = await pictureOf(page);
	await button(page, 'Start').click();
	await expect(cardOf(page)).toHaveCount(0);
	await expect.poll(() => pictureOf(page)).not.toBe(closed);

	// The film lasts five seconds and a half, more when the computer is busy.
	await expect(button(page, 'Inspect')).toBeFocused({ timeout: 40_000 });
	await expect(button(page, 'Skip the video')).toHaveCount(0);
	await expect(cardOf(page)).toHaveText(pointText(1, false));
	// Its button came up from under the window, which must not have scrolled to it.
	const scrolled = await page.locator('.stage').evaluate((stage) => stage.scrollTop);
	expect(scrolled).toBe(0);
});

test('Enter starts the film, never leaves it held down, then leaves it', async ({ page }) => {
	await openClass(page);
	await page.keyboard.down('Enter');
	await expect(button(page, 'Skip the video')).toBeFocused();
	await page.keyboard.down('Enter');
	await page.keyboard.up('Enter');
	await expect(cardOf(page)).toHaveCount(0);
	await page.keyboard.press('Enter');
	await expect(button(page, 'Inspect')).toBeFocused();
	await expect(cardOf(page)).toHaveText(pointText(1, false));
});

test('Less motion asked in the middle of the film ends it, and the robot stays still', async ({
	page
}) => {
	await openClass(page);
	await button(page, 'Start').click();
	await expect(cardOf(page)).toHaveCount(0);
	await page.emulateMedia({ reducedMotion: 'reduce' });
	// Long before the film would end by itself.
	await expect(button(page, 'Inspect')).toBeFocused({ timeout: 3000 });
	expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
	const parked = await pictureOf(page);
	await button(page, 'Replay from the start').click();
	await expect(button(page, 'Inspect')).toBeFocused();
	expect(await pictureOf(page)).toBe(parked);
});

/**
 * Presses a button that moves the card (`.card`) or what holds it (`.beside`), and stops this move as
 * soon as it is made, `time` milliseconds after its start: how low the foot of the card stands then,
 * in pixels. A move looked for at the next frame would be over already on a slow computer.
 */
function pressAndStop(
	page: Page,
	name: string,
	time: number,
	moved: '.beside' | '.card' = '.beside'
): Promise<number> {
	return page.evaluate(
		async ([text, at, selector]) => {
			// eslint-disable-next-line @typescript-eslint/unbound-method -- called below on its element
			const { animate } = Element.prototype;
			const stopped = new Promise<void>((resolve) => {
				Element.prototype.animate = function (this: Element, ...given) {
					const move = animate.apply(this, given);
					// Svelte first holds the card with an animation that lasts no time.
					if (this.matches(selector) && Number(move.effect?.getTiming().duration) > 0) {
						Element.prototype.animate = animate;
						move.pause();
						move.currentTime = at;
						resolve();
					}
					return move;
				};
			});
			const buttons = [...document.querySelectorAll('button')];
			buttons.find(({ textContent }) => textContent.trim() === text)?.click();
			await stopped;
			return document.querySelector('.card')?.getBoundingClientRect().bottom ?? 0;
		},
		[name, time, moved] as const
	);
}

/** Lets the card stopped on its way go on. */
async function letGo(page: Page): Promise<void> {
	await page.locator('.beside').evaluate((holder) => {
		for (const way of holder.getAnimations()) way.play();
	});
}

test('The card asked back on its way turns round where it is', async ({ page }) => {
	await openClass(page);
	// It takes its new height at the same time: a few pixels, where a jump has more than a hundred.
	const leaves = await pressAndStop(page, 'Start', 260);
	const comesBack = await pressAndStop(page, 'Skip the video', 0);
	expect(Math.abs(comesBack - leaves)).toBeLessThan(60);
	await letGo(page);
	await expect(button(page, 'Inspect')).toBeFocused();

	await button(page, 'Replay from the start').click();
	await expect(cardOf(page)).toHaveCount(0);
	const comes = await pressAndStop(page, 'Skip the video', 100);
	const leavesAgain = await pressAndStop(page, 'Replay from the start', 0);
	expect(Math.abs(leavesAgain - comes)).toBeLessThan(60);
	await letGo(page);
	await expect(cardOf(page)).toHaveCount(0);
});

test('The card that turns round keeps the lines that it shows', async ({ page }) => {
	await openClass(page);
	await startInspection(page);
	await expect.poll(() => page.evaluate(() => document.getAnimations().length)).toBe(0);
	await pressAndStop(page, 'Replay from the start', 200);
	await pressAndStop(page, 'Skip the video', 0);
	const moving = await cardOf(page).evaluate(
		(card) => card.getAnimations({ subtree: true }).length
	);
	expect(moving).toBe(0);
});

test('Less motion asked as the card leaves brings it back in the window', async ({ page }) => {
	await openClass(page);
	await pressAndStop(page, 'Start', 300);
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await expect(button(page, 'Inspect')).toBeFocused();
	await expect.poll(() => page.evaluate(() => document.getAnimations().length)).toBe(0);
	await expect(cardOf(page)).toBeInViewport({ ratio: 1 });
});

test('The table stops the film where it is, and new files leave it', async ({ page }) => {
	await page.clock.install({ time: '2027-01-21T15:00:00Z' });
	await openClass(page);
	// From here on, the time of the page only goes on when it is told to.
	await page.clock.pauseAt('2027-01-21T16:00:00Z');
	await button(page, 'Start').click();
	await page.clock.runFor(600);
	const before = await pictureOf(page);
	await button(page, 'Progress and statistics').click();
	await page.clock.runFor(10_000);
	await button(page, 'Back to the inspection').click();
	await expect(button(page, 'Skip the video')).toBeVisible();
	expect(await pictureOf(page)).toBe(before);
	await page.clock.runFor(200);
	expect(await pictureOf(page)).not.toBe(before);

	await drag(page, 'drop', [await journalFile(5, [])]);
	await expect(cardOf(page)).toHaveText(/5\s*journals ready\s*$/);
	await expect(button(page, 'Start')).toBeFocused();
});

test('A double click and Enter held down go on by one card', async ({ page }) => {
	await openClass(page);
	await button(page, 'Start').dblclick();
	await expect(cardOf(page)).toHaveCount(0);
	await button(page, 'Skip the video').dblclick();
	await expect(cardOf(page)).toHaveText(pointText(1, false));
	await button(page, 'Inspect').focus();
	await page.keyboard.down('Enter');
	await page.keyboard.down('Enter');
	await page.keyboard.down('Enter');
	await page.keyboard.up('Enter');
	await expect(cardOf(page)).toHaveText(pointText(1, true));
});

test('The table leaves the inspection where it stands, which starts over or takes new files', async ({
	page
}) => {
	await openClass(page);
	await expect(button(page, 'Replay from the start')).toHaveCount(0);
	await startInspection(page);
	await button(page, 'Inspect').click();
	await button(page, 'Next point').click();
	await button(page, 'Progress and statistics').click();
	await expect(cardOf(page)).toBeHidden();
	await expect(button(page, 'Replay from the start')).toHaveCount(0);
	await button(page, 'Back to the inspection').click();
	await expect(button(page, 'Inspect')).toBeFocused();
	await expect(cardOf(page)).toHaveText(pointText(2, false));

	await button(page, 'Replay from the start').click();
	await button(page, 'Skip the video').click();
	await expect(button(page, 'Inspect')).toBeFocused();
	await expect(cardOf(page)).toHaveText(pointText(1, false));

	await drag(page, 'drop', [await journalFile(5, [])]);
	await expect(cardOf(page)).toHaveText(/5\s*journals ready\s*$/);
});

test('The card moves from the size that it had, and its strokes stay from a point to the next', async ({
	page
}) => {
	await openClass(page);
	await startInspection(page);
	await pressAndStop(page, 'Inspect', 0, '.card');
	const heights = await page.locator('.card').evaluate((card) => {
		const effect = card.getAnimations()[0]?.effect;
		const frames = effect instanceof KeyframeEffect ? effect.getKeyframes() : [];
		return frames.map(({ height }) => Number.parseFloat(String(height)));
	});
	const [from = 0, to = 0] = heights;
	expect(from).toBeGreaterThan(0);
	expect(to).toBeGreaterThan(from);

	const stroke = await page.locator('.strokes i').first().elementHandle();
	await button(page, 'Next point').click();
	await expect(cardOf(page)).toHaveText(pointText(2, false));
	expect(await stroke.evaluate((element) => element.isConnected)).toBe(true);
});

/** How many lines of the card go past its sides. */
function linesOutside(page: Page): Promise<number> {
	return cardOf(page).evaluate((card) => {
		const room = card.getBoundingClientRect();
		return [...card.querySelectorAll('[data-line]')].filter((line) => {
			const text = document.createRange();
			text.selectNodeContents(line);
			const { left, right } = text.getBoundingClientRect();
			return left < room.left || right > room.right;
		}).length;
	});
}

/** The shapes of a window or of a projector, from wide to almost square. */
const SHAPES = [
	[1280, 720],
	[1920, 1200],
	[1280, 1024]
] as const;

test('The longest texts hold in the card, whatever the shape of the window', async ({ page }) => {
	// A move under way keeps the size that it goes to, from before the window changes.
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await openClass(page);
	await button(page, 'Start').click();
	for (let point = 1; point < POINTS.length; point += 1) {
		await button(page, 'Inspect').click();
		await button(page, 'Next point').click();
	}
	await button(page, 'Inspect').click();
	for (const [width, height] of SHAPES) {
		await page.setViewportSize({ width, height });
		expect(await linesOutside(page), `${width} × ${height}`).toBe(0);
	}

	await button(page, 'See the report').click();
	const [words, name] = [cardOf(page).getByRole('term'), cardOf(page).getByRole('definition')];
	for (const [width, height] of SHAPES) {
		await page.setViewportSize({ width, height });
		const [before, after] = await Promise.all([
			words.last().boundingBox(),
			name.last().boundingBox()
		]);
		if (!before || !after) throw new Error('The report has its last line.');
		const gap = after.x - before.x - before.width;
		expect(gap, `${width} × ${height}`).toBeGreaterThan(10);
	}

	for (const answer of ['End the inspection', 'Thank you!', 'We promise!']) {
		await button(page, answer).click();
		for (const [width, height] of SHAPES) {
			await page.setViewportSize({ width, height });
			expect(await linesOutside(page), `${answer} ${width} × ${height}`).toBe(0);
		}
	}
});

test('Nothing moves with less motion, the number being there at once, and the film left out', async ({
	page
}) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await openClass(page);
	const closed = await pictureOf(page);
	for (const name of ['Start', 'Inspect', 'Next point']) {
		await button(page, name).click();
		expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
	}
	expect(await cardOf(page).textContent()).toMatch(pointText(2, false));
	const parked = await pictureOf(page);
	expect(parked).not.toBe(closed);

	await button(page, 'Replay from the start').click();
	expect(await cardOf(page).textContent()).toMatch(pointText(1, false));
	await expect(button(page, 'Inspect')).toBeFocused();
	expect(await pictureOf(page)).toBe(parked);
});

test('The files chosen give the levels of the class, and the way back to the card', async ({
	page
}) => {
	await page.goto('journal/class');
	await expect(page).toHaveTitle('Numbers of the class · Stepwise');
	await expect(cardOf(page)).toContainText('Drag the journals of the class here.');
	await expect(button(page, 'Progress and statistics')).toHaveCount(0);
	await choose(page, 'Choose the files', await smallClass());
	await expect(cardOf(page)).toHaveText(/4\s*journals ready\s*$/);
	await button(page, 'Progress and statistics').click();

	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Progress and statistics');
	await expect(rowOf(page, 'First steps').getByRole('cell')).toHaveText([
		'4 / 4',
		'2.5',
		'2 min 00',
		'0',
		/^RobotError\s*A wall in the way$/
	]);
	await expect(rowOf(page, 'Sunny square').getByRole('cell')).toHaveText([
		'2 / 4',
		'9.0',
		'–',
		'2',
		/^SyntaxError\s*A missing :$/
	]);
	await expect(page.getByText('1 other level, opened by fewer than 3 learners')).toBeVisible();

	await button(page, 'Back to the inspection').click();
	await expect(button(page, 'Start')).toBeFocused();
});

test('The files left out are counted with their reason, and none is named', async ({ page }) => {
	const [one, two, three] = await smallClass();
	if (!one || !two || !three) throw new Error('The class has four files.');
	const changed = fileOf('mine.json', three.buffer.toString().replace('"steps": 4', '"steps": 1'));
	const older = fileOf('older.json', three.buffer.toString().replace('"format": 2', '"format": 1'));
	const holiday = fileOf('holiday.json', 'Hello');
	await page.goto('journal/class');
	await choose(page, 'Choose the files', [holiday]);
	await expect(cardOf(page)).toContainText(/0\s*journals/);
	await expect(cardOf(page)).toContainText('Its name looks like stepwise-a7f3c2.json.');

	// Each file given again counts once, and the files are added to those before.
	await choose(page, 'Choose other files', [one, one, changed, older, holiday]);
	await expect(cardOf(page)).toContainText(/1\s*journal\s*At least 3 journals are needed/);
	await expect(cardOf(page)).toContainText('1 journal not counted: it comes from another version');
	await expect(cardOf(page)).toContainText(
		'1 journal not counted: it was changed after its export.'
	);
	await expect(cardOf(page)).toContainText('1 file not counted: it is not a journal');
	await expect(cardOf(page)).not.toContainText('holiday');
	await expect(button(page, 'Progress and statistics')).toHaveCount(0);

	await choose(page, 'Add files', [two, three]);
	await expect(cardOf(page)).toHaveText(/3\s*journals ready\s*$/);
});

test('The files dropped anywhere on the window are read, a text dropped is not', async ({
	page
}) => {
	const files = await smallClass();
	await page.goto('journal/class');
	await drag(page, 'dragover', files);
	await expect(cardOf(page)).toContainText('Drop the files here.');
	await drag(page, 'dragleave', files);
	await expect(cardOf(page)).toContainText('Drag the journals of the class here.');
	await drag(page, 'dragover', []);
	await expect(cardOf(page)).toContainText('Drag the journals of the class here.');

	// The card changes once: it never asks again for the files that it is reading.
	await drag(page, 'dragover', files);
	await cardOf(page).evaluate((card) => {
		new MutationObserver(() => {
			if (card.textContent.includes('Drag the journals')) card.setAttribute('data-asked', '');
		}).observe(card, { childList: true, characterData: true, subtree: true });
	});
	await drag(page, 'drop', files);
	await expect(cardOf(page)).toHaveText(/4\s*journals ready\s*$/);
	await expect(cardOf(page)).not.toHaveAttribute('data-asked');

	// Dropped on the table, they lead back to the card, which says what they hold.
	await button(page, 'Progress and statistics').click();
	await drag(page, 'drop', [fileOf('holiday.json', 'Hello')]);
	await expect(cardOf(page)).toContainText(/4\s*journals ready\s*1 file not counted/);
	await expect(button(page, 'Start')).toBeFocused();
});

test('The file that the page of the journal exports is read, without a request', async ({
	page
}) => {
	await page.goto('journal');
	await button(page, 'Start the journal').click();
	await page.getByRole('link', { name: 'All levels' }).click();
	await page.getByRole('link', { name: 'Sandbox', exact: true }).click();
	await expect(codeOf(page)).toBeVisible();
	await page.goto('journal');
	const download = await downloadFrom(page, () => button(page, 'Export the journal').click());
	const text = readFileSync(await download.path(), 'utf8');

	await page.goto('journal/class', { waitUntil: 'networkidle' });
	const requests: string[] = [];
	page.on('request', (request) => requests.push(request.url()));
	await choose(page, 'Choose the files', [fileOf(download.suggestedFilename(), text)]);
	await expect(cardOf(page)).toContainText(/1\s*journal\s*At least 3 journals are needed/);
	expect(requests).toEqual([]);
});
