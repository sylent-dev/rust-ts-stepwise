// The robot driving licence (see Robot driving licence in specs.md): earned once every level is
// done, opened by the success panel of the level that completes them and of the last one, then by the
// end of the path of the home screen, named by the learner, and downloaded as a PDF of one page, made
// in the browser.
import type { Locator, Page } from '@playwright/test';
import {
	colorAt,
	completeTheGame,
	countOf,
	downloadFrom,
	downloadSheet,
	INK,
	licenceButton,
	licencePanel,
	openLicence,
	OTHER_LEVEL,
	passLastLevel,
	WHITE
} from './licence-support.ts';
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

/** The licence at the end of the path of the home screen. */
function pathLicence(page: Page): Locator {
	return page.getByRole('button', { name: 'My licence' });
}

/** The gray card in its place until every level is done. */
function pathUnearned(page: Page): Locator {
	return page.getByRole('img', { name: 'Every level leads here.' });
}

/** Whether a name is written on the licence of the path: the ink where the card writes it. */
function isNamed(card: Locator): Promise<boolean> {
	return card.locator('canvas').evaluate((canvas: HTMLCanvasElement) => {
		// Read from a copy: Chromium warns of a canvas of the page read again and again.
		const copy = document.createElement('canvas');
		copy.width = canvas.width;
		copy.height = canvas.height;
		const pen = copy.getContext('2d', { willReadFrequently: true });
		if (!pen) return false;
		pen.drawImage(canvas, 0, 0);
		// The place of the name, in the units of the card, 960 wide.
		const unit = canvas.width / 960;
		const { data } = pen.getImageData(312 * unit, 160 * unit, 580 * unit, 40 * unit);
		// Its red is enough: the paper is white, or nothing before it is drawn.
		return data.some((red, at) => at % 4 === 0 && data[at + 3] === 255 && red < 100);
	});
}

/** The color of the dots of the line to write a name on. */
const DOTS = [0x98, 0xa3, 0xb2];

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
	const picture = await downloadSheet(page, await openLicence(page));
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
	const panel = await openLicence(page);
	// The place of the name, the line under it, then the margin of the card on its right.
	const place = { left: 312, right: 896, top: 156, bottom: 210 };
	const line = { ...place, top: 213, bottom: 216 };
	const margin = { ...place, left: 920, right: 956, bottom: 230 };

	const unnamed = await downloadSheet(page, panel);
	expect(countOf(unnamed, WHITE, place)).toBe(584 * 54);
	expect(countOf(unnamed, DOTS, line)).toBeGreaterThan(100);

	await nameField(panel).pressSequentially('W'.repeat(30));
	await expect(nameField(panel)).toHaveValue('W'.repeat(25));
	const named = await downloadSheet(page, panel);
	expect(countOf(named, DOTS, line)).toBe(0);
	// Its last letter is there, and the margin stays white.
	expect(countOf(named, INK, { ...place, left: 880 })).toBeGreaterThan(0);
	expect(countOf(named, WHITE, margin)).toBe(36 * 74);
});

test('The last level leads to the licence each time, another level done again to the next one', async ({
	page
}) => {
	const success = await passLastLevel(page);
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

test('The path ends at a gray card while a level is left, even once a code has opened them all', async ({
	page
}) => {
	await page.goto('');
	const others = LEVELS.filter((name) => name !== LAST_LEVEL.name);
	await saveProgress(page, {
		...levelsDone(others),
		[LAST_LEVEL.name]: { done: false, passed: {}, goalSeen: false, openedByCode: true }
	});
	await page.goto('levels');
	await expect(pathUnearned(page)).toBeInViewport();
	await expect(pathLicence(page)).toHaveCount(0);
	expect(await savedLicence(page)).toBeNull();
});

test('Once every level is done, the end of the path opens the licence, and shows its name', async ({
	page
}) => {
	await page.goto('');
	await saveProgress(page, levelsDone(LEVELS));
	await page.goto('levels');
	const card = pathLicence(page);
	await expect(card).toBeInViewport({ ratio: 1 });
	await expect(pathUnearned(page)).toHaveCount(0);

	// The keyboard reaches it after the path, before the panel of the level chosen.
	await page.getByRole('radio', { checked: true }).focus();
	await page.keyboard.press('Tab');
	await expect(card).toBeFocused();
	await page.keyboard.press('Enter');
	await expect(licencePanel(page)).toBeVisible();
	await expect(nameField(licencePanel(page))).toBeFocused();
	await expect(card.locator('canvas')).toBeVisible();
	expect(await isNamed(card)).toBe(false);
	await page.keyboard.type('Zoé Moreau');
	await expect.poll(() => isNamed(card)).toBe(true);
	await page.keyboard.press('Escape');
	await expect(licencePanel(page)).toBeHidden();
	await expect(card).toBeFocused();
	await page.keyboard.press('Tab');
	await expect(page.getByRole('tab', { name: 'Map 1' })).toBeFocused();

	// The pointer opens it too, and it grows under it, unless the learner asked for less motion.
	await card.hover();
	await expect(card).toHaveCSS('transform', 'matrix(1.06, 0, 0, 1.06, 0, 0)');
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await expect(card).toHaveCSS('transform', 'none');
	await card.click();
	await expect(nameField(licencePanel(page))).toHaveValue('Zoé Moreau');
});

test('A learner who has the licence keeps it at the end of the path, a new level left to do', async ({
	page
}) => {
	await page.goto('');
	await saveProgress(page, levelsDone(LEVELS.filter((name) => name !== LAST_LEVEL.name)));
	await page.evaluate((levels) => {
		const licence = { earned: '2027-01-21', levels, chapters: 11, name: 'Zoé Moreau', version: 1 };
		localStorage.setItem('stepwise.licence', JSON.stringify(licence));
	}, LEVELS.length - 1);
	await page.goto('levels');
	await expect(pathLicence(page)).toBeInViewport();
	await expect(pathUnearned(page)).toHaveCount(0);
	await expect.poll(() => isNamed(pathLicence(page))).toBe(true);
});

test('A learner who had done every level earns the licence on the home screen, and Clear all progress takes it', async ({
	page
}) => {
	await page.goto('');
	await saveProgress(page, levelsDone(LEVELS));
	expect(await savedLicence(page)).toBeNull();
	await page.goto('levels');
	await expect.poll(() => savedLicence(page)).toMatchObject({ levels: LEVELS.length, name: '' });
	await expect(pathLicence(page)).toBeVisible();

	await page.getByRole('button', { name: 'Settings' }).click();
	const clear = page.getByRole('button', { name: 'Clear all progress' });
	await clear.hover();
	await expect(clear).toHaveCSS('cursor', 'pointer', { timeout: 3_000 });
	await clear.click();
	await expect(page.getByRole('button', { name: 'Progress cleared' })).toBeVisible();
	expect(await savedLicence(page)).toBeNull();
	await page.keyboard.press('Escape');
	await expect(pathUnearned(page)).toBeAttached();
	await expect(pathLicence(page)).toHaveCount(0);
});

test('The licence closes when another tab clears the progress', async ({ page, context }) => {
	await openLicence(page);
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
