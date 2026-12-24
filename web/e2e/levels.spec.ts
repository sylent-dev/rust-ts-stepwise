// The levels in their order (see Levels and progression in specs.md): the header of a level, its
// chapter, its number and the bar of the progress, and its name, which leads back to every level;
// the levels opening in order, a level still locked opened by its address; **Previous level** and
// **Next level**; a goal of the last line printed; the locked lines of a starting code; the cursor
// where the learner writes next when a level opens. On the first
// levels of the website, in their order (`web/levels/chapters.toml`), on Tell me how far, on Two
// sunny squares, and on its last level.
import type { Page } from '@playwright/test';
import {
	codeOf,
	codeText,
	control,
	cursorOf,
	editorSays,
	expect,
	expectCode,
	levelsDone,
	lineOf,
	litPadlocks,
	menuName,
	padlocks,
	panelOf,
	saveProgress,
	stateOf,
	test,
	writeCode,
	writeOver
} from './test-support.ts';

/**
 * The last level of the website, which moves as the levels are written: its number, which is the
 * count of the levels, and the stable name of the level before it, which opens it once done.
 */
const LAST_LEVEL = { number: 70, levelBefore: 'christmas-tree' };

/**
 * Tell me how far, the first level whose goal reads the console: its number, and the stable name of
 * the level before it. Its first map is a hall of 6 cells to the wall.
 */
const TELL_ME_HOW_FAR = { number: 32, levelBefore: 'as-high-as-far' };

/**
 * Two sunny squares, the first level whose starting code locks its lines: its number, the stable
 * name of the level before it, its starting code, the line of its task and an empty line, where the
 * learner writes, above its locked lines 3 to 6 calling `square()`, these lines, and the function
 * that paints its squares, written above them.
 */
const TWO_SUNNY_SQUARES = {
	number: 48,
	levelBefore: 'fizz-buzz',
	startingCode:
		'# Write the function square() above these lines\n\nsquare()\nrepeat 6:\n    forward()\nsquare()\n',
	locked: 'square()\nrepeat 6:\n    forward()\nsquare()\n',
	square:
		'function square():\n    start_painting(yellow)\n    repeat 4:\n        repeat 3:\n            forward()\n        turn_right()\n    stop_painting()\n\n'
};

/** The walk to the wall of Tell me how far, its cells counted, then `print` of what it says. */
const countedWalk = (printed: string) =>
	`let distance = 0\nwhile front_is_clear():\n    forward()\n    distance = distance + 1\nprint(${printed})\n`;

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
	await page.evaluate(() => {
		localStorage.setItem('stepwise.settings', JSON.stringify({ speed: 'instant', version: 1 }));
	});
	await saveProgress(page, levelsDone(done));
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

test('The name in the header leads back to every level, from a level and from the sandbox', async ({
	page
}) => {
	for (const screen of ['levels/1', 'sandbox']) {
		await page.goto(screen);
		await page.getByTitle('All levels').click();
		await expect(page).toHaveURL(/\/levels$/);
		await expect(page).toHaveTitle('All levels · Stepwise');
	}
});

test('A level still locked, opened by its address, names the level to play, and opens once that one is done in another tab', async ({
	page
}) => {
	await openLevel(page, 3);
	await expect(page.getByRole('heading', { name: 'This level is locked' })).toBeVisible();
	await expect(page.getByText('Finish 1. First steps to unlock this level.')).toBeVisible();
	await expect(page).toHaveTitle('This level is locked · Stepwise');
	await expect(page.getByRole('link', { name: 'All levels' })).toHaveAttribute('href', /\/levels$/);

	const other = await page.context().newPage();
	await other.goto('');
	await saveProgress(other, levelsDone(['first-steps', 'around-the-corner']));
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
	// The success panel comes once the robot has hopped (success.spec.ts tries it); Escape goes
	// back to the screen.
	await expect(page.getByRole('dialog', { name: 'Level 2 done!' })).toBeVisible();
	await page.keyboard.press('Escape');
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
	const mixedUp = await codeText(page);
	await page.keyboard.type('x');
	await expectCode(page, `${mixedUp}x`);
	await page.keyboard.press('ControlOrMeta+z');
	await expectCode(page, mixedUp);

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
	await writeCode(page, countedWalk('distance + 1'));
	await control(page, 'Run').click();
	await expect(stateOf(page)).toHaveText('Ended · goal not met');
	const consolePanel = panelOf(page, 'Console');
	await expect(consolePanel).toContainText('7');
	// The last line printed is the one goal not met: no other note, the robot on its square.
	await expect(consolePanel.locator('.note')).toHaveText([
		'The goal is not met: the console does not end with the line "6".'
	]);

	await writeCode(page, countedWalk('distance'));
	await control(page, 'Run').click();
	await expect(stateOf(page)).toHaveText('Ended · map 1 passed');
	await expect(consolePanel).toContainText('Map 1 passed. Try map 2.');
});

test('A level opens with the cursor where the learner writes next: under its starting code, or above its locked lines', async ({
	page
}) => {
	await openLevel(page, 1);
	await expect(codeOf(page)).toBeFocused();
	const starting = await codeText(page);
	await expect(cursorOf(page)).toHaveText(`Ln ${String(starting.split('\n').length)}, Col 1`);
	await page.keyboard.type('forward()');
	expect(await codeText(page)).toBe(`${starting}forward()`);

	const { number, levelBefore, startingCode, locked } = TWO_SUNNY_SQUARES;
	await openLevel(page, number, [levelBefore]);
	await expect(codeOf(page)).toBeFocused();
	await expect(cursorOf(page)).toHaveText('Ln 2, Col 1');
	await page.keyboard.type('!');
	expect(await codeText(page)).toBe(startingCode.replace(`\n${locked}`, `!\n${locked}`));
	await expect(litPadlocks(page)).toHaveCount(0);
});

test('A locked line of a starting code refuses every change and lights its padlock, and the function is written above', async ({
	page
}) => {
	const { number, levelBefore, locked, square } = TWO_SUNNY_SQUARES;
	await openLevel(page, number, [levelBefore]);
	await expect(padlocks(page)).toHaveCount(4);
	const code = await codeText(page);

	// A click on a locked line lights its padlock alone; the bar says nothing.
	await lineOf(page, 3).click();
	await expect(litPadlocks(page)).toHaveCount(1);
	await expect(litPadlocks(page)).toHaveCount(0);
	// A key, then a whole program pasted over the code: refused, the padlocks of the lines they
	// touch lit, a screen reader told why.
	await page.keyboard.type('x');
	await expect(litPadlocks(page)).toHaveCount(1);
	await expect(editorSays(page)).toHaveText('Locked line: write your code above it.');
	await expect(stateOf(page)).toHaveText('Ready');
	await writeOver(page, 'forward()\n');
	await expect(litPadlocks(page)).toHaveCount(4);
	expect(await codeText(page)).toBe(code);
	// A press on a padlock lights it too.
	await expect(litPadlocks(page)).toHaveCount(0);
	await padlocks(page).nth(1).click();
	await expect(litPadlocks(page)).toHaveCount(1);

	// The line of the task, selected whole by a triple click, then typed over: the locked lines
	// stay apart from it.
	await lineOf(page, 1).click({ clickCount: 3 });
	await page.keyboard.type('#');
	expect(await codeText(page)).toBe(`#\n${locked}`);

	// The function written above the locked lines: the level is done.
	await page.keyboard.press('Home');
	await page.keyboard.insertText(square);
	expect(await codeText(page)).toBe(`${square}#\n${locked}`);
	await control(page, 'Run').click();
	await expect(stateOf(page)).toHaveText('Ended · level done');
});
