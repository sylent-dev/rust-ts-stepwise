// **Clear all progress** (see Settings in specs.md): the last button of the settings, which fills
// in red while the pointer or the focus rests on it, and clears every level once it is full, the
// settings and the code of the sandbox kept; the screens follow, in every tab. For a learner who
// asked for less motion, whose bar fills all the same: it measures the time to wait.
import type { Locator, Page } from '@playwright/test';
import {
	codeOf,
	codeText,
	expect,
	expectCode,
	levelsDone,
	openLevelWith,
	saveCode,
	saveProgress,
	test,
	writeCode
} from './test-support.ts';
import { saveJournal } from './journal-support.ts';

test.use({ reducedMotion: 'reduce' });

/** Opens the settings from the screen shown: their panel. */
async function openSettings(page: Page): Promise<Locator> {
	await page.getByRole('button', { name: 'Settings' }).click();
	const settings = page.getByRole('dialog', { name: 'Settings' });
	await expect(settings).toBeVisible();
	return settings;
}

/** **Clear all progress**, at the end of the settings, by its name before and once it clears. */
function clearButton(settings: Locator): Locator {
	return settings.getByRole('button', { name: /^(Clear all progress|Progress cleared)$/ });
}

/** Waits until the bar of **Clear all progress** is full: the pointer turns into a hand. */
async function expectFull(button: Locator): Promise<void> {
	await expect(button).toHaveCSS('cursor', 'pointer', { timeout: 3_000 });
}

/**
 * Waits until the bar of the button has emptied. A browser shortens a transition that reverses one
 * cut short, in proportion to how far that one had gone (CSS Transitions, the reversing shortening
 * factor): coming back while the bar has hardly begun to empty fills it again at once, as it
 * shows, and a click then clears.
 */
async function expectEmpty(button: Locator): Promise<void> {
	await expect(button).toHaveCSS('cursor', 'default');
	await expect(button.locator('.fill')).toHaveCSS('clip-path', 'inset(0px 100% 0px 0px)');
}

/** What the browser keeps under a name of Stepwise (`progress`), read back; nothing without it. */
async function held(page: Page, name: string): Promise<unknown> {
	return page.evaluate(
		(key) => JSON.parse(localStorage.getItem(key) ?? 'null') as unknown,
		`stepwise.${name}`
	);
}

/** The stone of a level on the path of the home screen, by its number. */
function stone(page: Page, number: number): Locator {
	return page.getByRole('radio', { name: new RegExp(`^${String(number)}\\. `) });
}

test('A passing click clears nothing; a click once the bar is full clears every level, the settings, the sandbox and the session journal kept', async ({
	page
}) => {
	await page.goto('');
	await saveProgress(page, {
		...levelsDone(['first-steps', 'around-the-corner']),
		'small-waves': { openedByCode: true }
	});
	await saveCode(page, { 'first-steps': 'forward()\n', sandbox: 'turn_left()\n' });
	await page.evaluate(() => {
		localStorage.setItem('stepwise.settings', JSON.stringify({ theme: 'night-desk', version: 1 }));
	});
	// The session journal isn't progress: it goes on.
	await saveJournal(page);
	const journal = await held(page, 'journal');
	await page.goto('levels');
	// The home screen opens on the last level open that isn't done: the one opened by its code.
	await expect(stone(page, 8)).toBeChecked();

	const settings = await openSettings(page);
	const button = clearButton(settings);
	await expect(button).toHaveAccessibleName('Clear all progress');
	await expect(button).toHaveAccessibleDescription('Stay on it for 2 seconds, then press it.');
	await button.click();
	await expect(button).toHaveAccessibleName('Clear all progress');
	expect(await held(page, 'progress')).not.toBeNull();

	await expectFull(button);
	const size = await button.boundingBox();
	await button.click();
	await expect(button).toHaveAccessibleName('Progress cleared');
	await expect(button).toHaveAccessibleDescription('Every level is back at its start.');
	// It says so in place of its name, at its size, under the pointer.
	expect(await button.boundingBox()).toEqual(size);
	expect(await held(page, 'progress')).toBeNull();
	expect(await held(page, 'code')).toEqual({
		levels: { sandbox: { text: 'turn_left()\n' } },
		version: 1
	});
	expect(await held(page, 'settings')).toEqual({ theme: 'night-desk', version: 1 });
	expect(await held(page, 'journal')).toEqual(journal);

	// Nothing more to click: the bar is gone.
	await button.hover();
	await expect(button).toHaveCSS('cursor', 'default');

	// Behind the panel, the home screen has chosen the first level again, the only one open.
	await page.keyboard.press('Escape');
	await expect(stone(page, 1)).toBeChecked();
	await expect(stone(page, 1)).toHaveAccessibleName('1. First steps, to play');
	await expect(stone(page, 3)).toHaveAccessibleName('3. Mixed-up lines, locked');
	await expect(stone(page, 8)).toHaveAccessibleName('8. Small waves, locked');
});

test('The focus of the keyboard fills the bar too; the title screen says Play again', async ({
	page
}) => {
	await openLevelWith(page, 1, {});
	await page.goto('');
	await expect(page.getByRole('button', { name: 'Continue' })).toBeVisible();

	const settings = await openSettings(page);
	const button = clearButton(settings);
	for (
		let tabs = 0;
		tabs < 8 && !(await button.evaluate((it) => it === document.activeElement));
		tabs++
	) {
		await page.keyboard.press('Tab');
	}
	await expect(button).toBeFocused();
	await page.keyboard.press('Enter');
	await expect(button).toHaveAccessibleName('Clear all progress');

	await expectFull(button);
	await page.keyboard.press('Enter');
	await expect(button).toHaveAccessibleName('Progress cleared');
	await expect(button).toBeFocused();
	await page.keyboard.press('Escape');
	await expect(page.getByRole('button', { name: 'Play' })).toBeVisible();
});

test('From the screen of a level that it locks, the learner lands on the home screen', async ({
	page
}) => {
	await openLevelWith(page, 3, levelsDone(['first-steps', 'around-the-corner']));
	const button = clearButton(await openSettings(page));
	await button.hover();
	await expectFull(button);
	await button.click();

	await expect(page).toHaveURL(/\/levels$/);
	await expect(stone(page, 1)).toBeChecked();
	await expect(page.getByRole('heading', { name: 'This level is locked' })).toHaveCount(0);

	// The home screen took the place of the level in the history: Back leads to the screen before
	// the level, the title screen, never to the level, locked.
	await page.goBack();
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Stepwise');
});

test('Leaving the button empties its bar: a click or a key on the way back clears nothing', async ({
	page
}) => {
	await openLevelWith(page, 1, {});
	const settings = await openSettings(page);
	const button = clearButton(settings);
	await button.hover();
	await expectFull(button);
	await page.mouse.move(0, 0);
	await expectEmpty(button);
	await button.click();
	await expect(button).toHaveAccessibleName('Clear all progress');

	// The same with the keyboard: the focus leaves the full bar, then comes back.
	await page.mouse.move(0, 0);
	await button.focus();
	await page.keyboard.press('Shift+Tab');
	await page.keyboard.press('Tab');
	await expect(button).toBeFocused();
	await expectFull(button);
	await page.keyboard.press('Shift+Tab');
	await expectEmpty(button);
	await page.keyboard.press('Tab');
	await page.keyboard.press('Enter');
	await expect(button).toHaveAccessibleName('Clear all progress');
	expect(await held(page, 'progress')).not.toBeNull();
});

test('The screen of the first level starts again on its starting code, the panel still open', async ({
	page
}) => {
	await openLevelWith(page, 1, {});
	const starting = await codeText(page);
	await writeCode(page, 'forward()\nforward()\n');

	const settings = await openSettings(page);
	const button = clearButton(settings);
	await button.hover();
	await expectFull(button);
	await button.click();
	await expect(button).toHaveAccessibleName('Progress cleared');
	await expect(page).toHaveURL(/\/levels\/1$/);

	await page.keyboard.press('Escape');
	await expectCode(page, starting);
	// The code that was replaced can't come back.
	await codeOf(page).focus();
	await page.keyboard.press('ControlOrMeta+Z');
	await expectCode(page, starting);
});

test('Every tab follows: the first level starts again, a level that it locks shows its message, the sandbox keeps its code', async ({
	page,
	context
}) => {
	await openLevelWith(page, 1, levelsDone(['first-steps', 'around-the-corner']));
	const starting = await codeText(page);
	await writeCode(page, 'forward()\n');

	const locked = await context.newPage();
	await locked.goto('levels/3');
	await expect(codeOf(locked)).toBeVisible();

	const sandbox = await context.newPage();
	await sandbox.goto('sandbox');
	await writeCode(sandbox, 'turn_left()\n');

	const home = await context.newPage();
	await home.goto('levels');
	const button = clearButton(await openSettings(home));
	await button.hover();
	await expectFull(button);
	await button.click();
	await expect(button).toHaveAccessibleName('Progress cleared');

	await expectCode(page, starting);
	await expect(locked.getByRole('heading', { name: 'This level is locked' })).toBeVisible();
	await expect(locked.getByText('Finish 1. First steps to unlock this level.')).toBeVisible();
	await expectCode(sandbox, 'turn_left()\n');
});
