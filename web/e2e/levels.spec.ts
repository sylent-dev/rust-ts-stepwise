// The levels in their order (see Levels and progression in specs.md): the header of a level, its
// chapter, its number and the bar of the progress; the levels opening in order, a level still
// locked opened by its address; **Previous level** and **Next level**; a goal of the last line
// printed. On the first levels of the website, in their order (`web/levels/chapters.toml`), on
// Tell me how far, and on its last level.
import type { Page } from '@playwright/test';
import {
	codeOf,
	control,
	expect,
	menuName,
	panelOf,
	stateOf,
	test,
	writeCode
} from './test-support.ts';

/**
 * The last level of the website, which moves as the levels are written: its number, which is the
 * count of the levels, and the stable name of the level before it, which opens it once done.
 */
const LAST_LEVEL = { number: 46, levelBefore: 'the-vote' };

/**
 * Tell me how far, the first level whose goal reads the console: its number, and the stable name of
 * the level before it. Its first map is a hall of 6 steps to the wall.
 */
const TELL_ME_HOW_FAR = { number: 32, levelBefore: 'as-high-as-far' };

/** The walk to the wall of Tell me how far, its steps counted, then `print` of what it says. */
const countedWalk = (printed: string) =>
	`let steps = 0\nwhile front_is_clear():\n    forward()\n    steps = steps + 1\nprint(${printed})\n`;

/** A program that takes the robot around the corners of level 2, Around the corner. */
const AROUND_THE_CORNER =
	'forward()\nforward()\nforward()\nturn_left()\nforward()\nforward()\nturn_right()\nforward()\n';

/**
 * Opens the level of this number by its address, at the speed **Instant**, the levels of `done`
 * done: their stable names, as the progress keeps them. Saved once, before the level opens: a
 * reload keeps what the page has saved since.
 */
async function openLevel(page: Page, number: number, done: string[] = []): Promise<void> {
	await page.goto('');
	await page.evaluate((names) => {
		localStorage.setItem('stepwise.settings', JSON.stringify({ speed: 'instant', version: 1 }));
		const levels = Object.fromEntries(names.map((name) => [name, { done: true, passed: {} }]));
		localStorage.setItem('stepwise.progress', JSON.stringify({ levels, version: 1 }));
	}, done);
	await page.goto(`levels/${String(number)}`);
}

/** A row of the menu open, by its text. */
function menuRow(page: Page, name: string) {
	return page.getByRole('menu').getByRole('menuitem', { name, exact: true });
}

test('A level names its chapter and its number in the header, whose bar fills with the levels done', async ({
	page
}) => {
	await openLevel(page, 2, ['first-steps']);
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Around the corner');
	const header = page.getByRole('banner');
	await expect(header.getByText('Hello, robot', { exact: true })).toBeVisible();
	await expect(header.getByText('2', { exact: true })).toBeVisible();
	await expect(page.getByRole('progressbar', { name: 'Your progress' })).toHaveAttribute(
		'aria-valuetext',
		`1 of ${String(LAST_LEVEL.number)} levels done`
	);
	await expect(page).toHaveTitle('2. Around the corner · Stepwise');
});

test('A level still locked, opened by its address, names the level to play, and opens once that one is done in another tab', async ({
	page
}) => {
	await openLevel(page, 3);
	await expect(page.getByRole('heading', { name: 'This level is locked' })).toBeVisible();
	await expect(page.getByText('Finish 1. First steps to unlock this level.')).toBeVisible();
	await expect(page).toHaveTitle('This level is locked · Stepwise');
	await expect(page.getByRole('link', { name: 'All levels' })).toHaveAttribute('href', /\/$/);

	const other = await page.context().newPage();
	await other.goto('');
	await other.evaluate(() => {
		const done = { done: true, passed: {} };
		localStorage.setItem(
			'stepwise.progress',
			JSON.stringify({ levels: { 'first-steps': done, 'around-the-corner': done }, version: 1 })
		);
	});
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Mixed-up lines');
	await expect(codeOf(page)).toBeVisible();
});

test('Next level, greyed until the level is done, opens the next one with the keyboard in its code; Previous level goes back', async ({
	page
}) => {
	await openLevel(page, 2, ['first-steps']);
	await expect(codeOf(page)).toBeVisible();
	await menuName(page, 'Level').click();
	await expect(menuRow(page, 'Next level')).toHaveAttribute('aria-disabled', 'true');
	await expect(menuRow(page, 'Previous level')).not.toHaveAttribute('aria-disabled', 'true');
	await page.keyboard.press('Escape');

	await writeCode(page, AROUND_THE_CORNER);
	await control(page, 'Run').click();
	await expect(stateOf(page)).toHaveText('Ended · level done');
	await menuName(page, 'Level').click();
	await menuRow(page, 'Next level').click();
	await expect(page).toHaveURL(/\/levels\/3$/);
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Mixed-up lines');
	await expect(codeOf(page)).toBeFocused();
	await expect(codeOf(page)).toContainText('The right lines, in the wrong order');
	await expect(stateOf(page)).toHaveText('Ready');
	// The commands of the screen and the command menu follow the editor of the new level.
	await page.keyboard.press('Control+Space');
	await expect(page.getByRole('listbox', { name: 'Commands' })).toBeVisible();
	await page.keyboard.press('Escape');
	await page.keyboard.type('x');
	await expect(codeOf(page)).toContainText('x#');
	await page.keyboard.press('ControlOrMeta+z');
	await expect(codeOf(page)).not.toContainText('x#');

	await menuName(page, 'Level').click();
	await expect(menuRow(page, 'Next level')).toHaveAttribute('aria-disabled', 'true');
	await menuRow(page, 'Previous level').click();
	await expect(page).toHaveURL(/\/levels\/2$/);
	await expect(codeOf(page)).toContainText('turn_left()');
});

test('Previous level is greyed on the first level, and Next level on the last one', async ({
	page
}) => {
	await openLevel(page, 1);
	await expect(codeOf(page)).toBeVisible();
	await menuName(page, 'Level').click();
	await expect(menuRow(page, 'Previous level')).toHaveAttribute('aria-disabled', 'true');

	await openLevel(page, LAST_LEVEL.number, [LAST_LEVEL.levelBefore]);
	await expect(codeOf(page)).toBeVisible();
	await menuName(page, 'Level').click();
	await expect(menuRow(page, 'Next level')).toHaveAttribute('aria-disabled', 'true');
	await expect(menuRow(page, 'Previous level')).not.toHaveAttribute('aria-disabled', 'true');
});

test('A goal of the last line printed names the line in the console, and passes once the program ends on it', async ({
	page
}) => {
	await openLevel(page, TELL_ME_HOW_FAR.number, [TELL_ME_HOW_FAR.levelBefore]);
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Tell me how far');
	await writeCode(page, countedWalk('steps + 1'));
	await control(page, 'Run').click();
	await expect(stateOf(page)).toHaveText('Ended · goal not met');
	const consolePanel = panelOf(page, 'Console');
	await expect(consolePanel).toContainText('7');
	await expect(consolePanel).toContainText(
		'The goal is not met: the console does not end with the line "6".'
	);
	await expect(consolePanel).not.toContainText('the robot is not in the right place');

	await writeCode(page, countedWalk('steps'));
	await control(page, 'Run').click();
	await expect(stateOf(page)).toHaveText('Ended · map 1 passed');
	await expect(consolePanel).toContainText('Map 1 passed. Try map 2.');
});
