// The home screen (see Home screen in specs.md): the path of the levels, a stone for each, which the
// arrows move along where they point, and on the right the level chosen, its goal and its one
// button. On the first levels of the website, in their order (`web/levels/chapters.toml`): First
// steps, Around the corner, Mixed-up lines, then the four of Again and again.
import { readdirSync } from 'node:fs';
import type { Locator, Page } from '@playwright/test';
import { codeOf, expect, levelsDone, saveProgress, test } from './test-support.ts';

/**
 * The stable names of the levels of the website, in the order of their files: neither the sandbox
 * nor the list of the chapters. As many as the path has stones.
 */
const LEVELS = readdirSync(new URL('../levels', import.meta.url))
	.filter((file) => file.endsWith('.toml') && file !== 'sandbox.toml' && file !== 'chapters.toml')
	.map((file) => file.replace(/\.toml$/, ''));

/** Opens the home screen, the levels of `done` done, by their stable names. */
async function openHome(page: Page, done: readonly string[]): Promise<void> {
	await page.goto('');
	await saveProgress(page, levelsDone(done));
	await page.goto('levels');
}

/** The stone of a level on the path, by its number. */
function stone(page: Page, number: number): Locator {
	return page.getByRole('radio', { name: new RegExp(`^${String(number)}\\. `) });
}

/** The panel of the level chosen. */
function panel(page: Page): Locator {
	return page.getByRole('complementary');
}

test('The screen opens on the first level not done, which Play opens', async ({ page }) => {
	await openHome(page, ['first-steps']);
	await expect(stone(page, 2)).toBeChecked();
	await expect(stone(page, 2)).toHaveAccessibleName('2. Around the corner, to play');
	await expect(stone(page, 1)).toHaveAccessibleName('1. First steps, done');
	await expect(stone(page, 3)).toHaveAccessibleName('3. Mixed-up lines, locked');
	await expect(panel(page)).toHaveAccessibleName('2. Around the corner');
	await expect(panel(page).getByText('Chapter I · Hello, robot')).toBeVisible();
	// A screen reader hears the chapter after the level, from its band.
	await expect(stone(page, 2)).toHaveAccessibleDescription('Chapter 1 · Hello, robot');

	await panel(page).getByRole('button', { name: 'Play' }).click();
	await expect(page).toHaveURL(/\/levels\/2$/);
});

test('A click chooses a level; a level locked names the level to finish first', async ({
	page
}) => {
	await openHome(page, ['first-steps']);
	await stone(page, 5).click();
	await expect(stone(page, 5)).toBeChecked();
	await expect(stone(page, 2)).not.toBeChecked();
	await expect(panel(page).getByText('Chapter II · Again and again')).toBeVisible();
	await expect(
		panel(page).getByText('Finish 2. Around the corner to unlock this level.')
	).toBeVisible();
	await expect(panel(page).getByRole('button', { name: 'Locked' })).toBeDisabled();
	await expect(panel(page).getByRole('button', { name: 'Play' })).toHaveCount(0);

	// A level done opens as the level to play.
	await stone(page, 1).click();
	await panel(page).getByRole('button', { name: 'Play' }).click();
	await expect(page).toHaveURL(/\/levels\/1$/);
});

test('The path is one stop of Tab, and the arrows move the robot where they point', async ({
	page
}) => {
	await openHome(page, []);
	// The name, the three links of the header, then the stone chosen alone.
	await page.getByTitle('Title screen').focus();
	for (const name of ['Sandbox', 'Manual', 'Settings']) {
		await page.keyboard.press('Tab');
		await expect(page.locator(':focus')).toHaveAccessibleName(name);
	}
	await page.keyboard.press('Tab');
	await expect(stone(page, 1)).toBeFocused();

	// The first row goes right, 1 to 3; the second comes back, 8 on the left of 4.
	const moves = [
		['ArrowRight', 2],
		['ArrowDown', 8],
		['ArrowUp', 3],
		['ArrowLeft', 2],
		['End', LEVELS.length],
		['Home', 1]
	] as const;
	for (const [key, number] of moves) {
		await page.keyboard.press(key);
		await expect(stone(page, number)).toBeChecked();
		await expect(stone(page, number)).toBeFocused();
	}
	// Nothing above the first row: the robot stays.
	await page.keyboard.press('ArrowUp');
	await expect(stone(page, 1)).toBeFocused();

	await page.keyboard.press('Tab');
	await expect(panel(page).getByRole('button', { name: 'Play' })).toBeFocused();
});

test('A click on a stone reaches it under the title of the stone before it', async ({ page }) => {
	await openHome(page, []);
	// The title of 1 passes over 2, its neighbor: the pointer goes from one to the other at once.
	await stone(page, 1).hover();
	await expect(stone(page, 2)).not.toBeChecked();
	await stone(page, 2).click();
	await expect(stone(page, 2)).toBeChecked();
});

test('Once every level is done, the screen opens on the last one, the path scrolled to it', async ({
	page
}) => {
	await openHome(page, LEVELS);
	await expect(stone(page, LEVELS.length)).toBeChecked();
	await expect(stone(page, LEVELS.length)).toBeInViewport();
	await expect(stone(page, 1)).not.toBeInViewport();
	await expect(panel(page).getByRole('button', { name: 'Play' })).toBeVisible();
});

test('The goal names its shortcuts by their keys, as on the level screen', async ({ page }) => {
	await openHome(page, ['first-steps', 'around-the-corner']);
	await expect(panel(page)).toHaveAccessibleName('3. Mixed-up lines');
	await expect(panel(page).getByText('Put them back in order')).toBeVisible();
	await expect(panel(page)).not.toContainText('move-line-up');
	await expect(panel(page).locator('kbd').first()).toBeVisible();
});

/** How many scripts that the page at `address` loads hold the code editor, once `ready` shows. */
async function editorScripts(page: Page, address: string, ready: Locator): Promise<number> {
	const scripts: Promise<string>[] = [];
	page.on('response', (response) => {
		if (new URL(response.url()).pathname.endsWith('.js')) scripts.push(response.text());
	});
	await page.goto(address);
	await expect(ready).toBeVisible();
	const loaded = await Promise.all(scripts);
	return loaded.filter((script) => script.includes('cm-content')).length;
}

// The home screen reads the keys of the commands of a level, which hold the names of the edits:
// those live apart from the editor (`editor/edit-names.ts`), so that it doesn't load CodeMirror.
test('The home screen loads nothing of the code editor', async ({ page }) => {
	expect(await editorScripts(page, 'levels', page.getByRole('radiogroup'))).toBe(0);
});

// Without it, the test above could pass for nothing: the editor holds what it looks for.
test('A level loads the code editor, which the home screen leaves out', async ({ page }) => {
	expect(await editorScripts(page, 'levels/1', codeOf(page))).toBeGreaterThan(0);
});
