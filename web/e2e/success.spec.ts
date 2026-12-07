// The success panel (see Level screen in specs.md): it comes once the robot has hopped, at every
// speed, says the level, its maps, the numbers and the words of the code that passed it, and leads
// to the next level, back to the code or to all the levels. On level 2, Around the corner, a level
// of one map, on level 12, Where is the wall?, a level of three maps, and on level 68, Escape the
// maze, the last level of the game. The tests of its wait hold the clock of the page, which they
// move by hand.
import type { Locator, Page } from '@playwright/test';
import {
	codeOf,
	control,
	expect,
	leanOn,
	menuName,
	openLevelWith,
	stateOf,
	stepsRun,
	successHead,
	test,
	writeCode
} from './test-support.ts';

/** A program that takes the robot around the corners of level 2, its comment and its blank line left out of its lines. */
const AROUND_THE_CORNER =
	'# Around the corner\nforward()\nforward()\nforward()\n\nturn_left()\nforward()\nforward()\nturn_right()\nforward()\n';

/** A program that walks to the wall on the three maps of level 12, its solution. */
const WALK = 'repeat 9:\n    if front_is_clear():\n        forward()\n';

/** A program that follows the right wall out of the three mazes of level 68, its solution. */
const ESCAPE = [
	'while true:',
	'    if front_is(red):',
	'        break',
	'    if right_is_clear():',
	'        turn_right()',
	'        forward()',
	'    else if front_is_clear():',
	'        forward()',
	'    else:',
	'        turn_left()',
	''
].join('\n');

/**
 * Opens the level of this number by its address, at the speed **Instant**, so that a program ends
 * at once, the level before it done and its goal seen, so that its bubble doesn't open: the stable
 * names of both. Saved once, before the level opens.
 */
async function openLevel(
	page: Page,
	number: number,
	names: { before: string; level: string }
): Promise<void> {
	await openLevelWith(page, number, {
		[names.before]: { done: true, passed: {} },
		[names.level]: { goalSeen: true, passed: {} }
	});
}

/** Opens level 2, Around the corner, and runs its solution: the level is done. */
async function passAroundTheCorner(page: Page): Promise<void> {
	await openLevel(page, 2, { before: 'first-steps', level: 'around-the-corner' });
	await writeCode(page, AROUND_THE_CORNER);
	await control(page, 'Run').click();
	await expect(stateOf(page)).toHaveText('Ended · level done');
}

/**
 * Opens level 2 with its solution written, the clock of the page stopped, so that the wait of the
 * panel moves only by `page.clock.runFor`: a test that acts during it never races it.
 */
async function holdAroundTheCorner(page: Page): Promise<void> {
	await page.clock.install();
	await openLevel(page, 2, { before: 'first-steps', level: 'around-the-corner' });
	await writeCode(page, AROUND_THE_CORNER);
	await page.clock.pauseAt(await page.evaluate(() => Date.now() + 1000));
}

/** Runs the code of a page whose clock is stopped, to its end: the level is done. */
async function runHeld(page: Page): Promise<void> {
	await control(page, 'Run').click();
	await page.clock.runFor(100);
	await expect(stateOf(page)).toHaveText('Ended · level done');
}

/** Whether the progress saved says level 2 done. */
async function expectAroundTheCornerDone(page: Page): Promise<void> {
	const saved = await page.evaluate(() => localStorage.getItem('stepwise.progress'));
	expect(JSON.parse(saved ?? 'null')).toMatchObject({
		levels: { 'around-the-corner': { done: true } }
	});
}

/** The success panel of a level, by its title. */
function panelOf(page: Page, number: number): Locator {
	return page.getByRole('dialog', { name: `Level ${String(number)} done!` });
}

test('The panel comes once the robot has hopped, and says the level, its numbers and the words of its code', async ({
	page
}) => {
	await passAroundTheCorner(page);
	const panel = panelOf(page, 2);
	await expect(panel).toBeVisible();

	await expect(panel.getByText('Around the corner', { exact: true })).toBeVisible();
	await expect(panel).not.toContainText('passed');
	const steps = await stepsRun(page);
	await expect(panel.getByText(`8 lines · ${String(steps)} steps`, { exact: true })).toBeVisible();
	await expect(panel.getByRole('list', { name: '# You used' }).getByRole('listitem')).toHaveText([
		'forward()',
		'turn_left()',
		'turn_right()'
	]);
	await expect(panel.getByRole('button', { name: 'Next level: 3. Mixed-up lines' })).toBeFocused();
	await expect(panel.getByRole('button', { name: 'Stay on this level' })).toBeVisible();
	await expect(panel.getByRole('link', { name: 'All levels' })).toHaveAttribute(
		'href',
		/\/levels$/
	);
});

test('Enter opens the next level, with the keyboard in its code', async ({ page }) => {
	await passAroundTheCorner(page);
	await expect(panelOf(page, 2)).toBeVisible();
	await page.keyboard.press('Enter');
	await expect(page).toHaveURL(/\/levels\/3$/);
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Mixed-up lines');
	await expect(panelOf(page, 2)).toBeHidden();
	await expect(codeOf(page)).toBeFocused();
});

test('Enter held down since the program ran opens nothing', async ({ page }) => {
	await openLevel(page, 2, { before: 'first-steps', level: 'around-the-corner' });
	await writeCode(page, AROUND_THE_CORNER);
	await codeOf(page).focus();
	await page.keyboard.down('ControlOrMeta');
	await leanOn(page, 'Enter');
	await page.keyboard.up('ControlOrMeta');
	await expect(panelOf(page, 2)).toBeVisible();
	await leanOn(page, 'Enter');
	await page.keyboard.up('Enter');
	await expect(panelOf(page, 2)).toBeVisible();
	await expect(page).toHaveURL(/\/levels\/2$/);
});

test('Stay on this level, Escape and a click on the veil close it, the keyboard back in the code', async ({
	page
}) => {
	await passAroundTheCorner(page);
	const panel = panelOf(page, 2);
	await panel.getByRole('button', { name: 'Stay on this level' }).click();
	await expect(panel).toBeHidden();
	await expect(codeOf(page)).toBeFocused();

	// Each run that makes the level done brings it again.
	await control(page, 'Run').click();
	await expect(panel).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(panel).toBeHidden();
	await expect(codeOf(page)).toBeFocused();
	await page.keyboard.type('x');
	await expect(codeOf(page)).toContainText('x');
	await page.keyboard.press('ControlOrMeta+z');

	await control(page, 'Run').click();
	await expect(panel).toBeVisible();
	await page.mouse.click(10, 10);
	await expect(panel).toBeHidden();
	await expect(page).toHaveURL(/\/levels\/2$/);
});

test('All levels opens the home screen', async ({ page }) => {
	await passAroundTheCorner(page);
	await panelOf(page, 2).getByRole('link', { name: 'All levels' }).click();
	await expect(page).toHaveURL(/\/levels$/);
});

test('The panel comes once the robot has hopped, even at Instant, not before', async ({ page }) => {
	await holdAroundTheCorner(page);
	await runHeld(page);
	// The learner sees the map done a moment first.
	await page.clock.runFor(700);
	await expect(panelOf(page, 2)).toBeHidden();
	await page.clock.runFor(300);
	await expect(panelOf(page, 2)).toBeVisible();
});

test('Reset while the robot hops keeps the panel from coming, the level staying done', async ({
	page
}) => {
	await holdAroundTheCorner(page);
	await runHeld(page);
	await control(page, 'Reset').click();
	await expect(stateOf(page)).toHaveText('Ready');
	await page.clock.runFor(1500);
	await expect(panelOf(page, 2)).toBeHidden();
	await expectAroundTheCornerDone(page);
});

test('A change of the code while the robot hops keeps the panel from coming', async ({ page }) => {
	await holdAroundTheCorner(page);
	await runHeld(page);
	await codeOf(page).focus();
	await page.keyboard.press('End');
	await page.keyboard.type('# done');
	await page.clock.runFor(1500);
	await expect(panelOf(page, 2)).toBeHidden();
	await expectAroundTheCornerDone(page);
});

test('A panel opened while the robot hops keeps the panel from coming', async ({ page }) => {
	await holdAroundTheCorner(page);
	await runHeld(page);
	await menuName(page, 'Level').click();
	await page.getByRole('menuitem', { name: 'Restore starting code…' }).click();
	const confirmation = page.getByRole('alertdialog', { name: /^Restore the starting code of / });
	await expect(confirmation).toBeVisible();
	await page.clock.runFor(1500);
	await expect(panelOf(page, 2)).toBeHidden();
	await expect(confirmation).toBeVisible();
	await expectAroundTheCornerDone(page);
});

test('A level of several maps says them, and its steps on the last map', async ({ page }) => {
	await openLevel(page, 12, { before: 'oops-wrong-row', level: 'where-is-the-wall' });
	await writeCode(page, WALK);
	for (const map of [1, 2, 3]) {
		await page.getByRole('tab', { name: `Map ${String(map)}` }).click();
		await control(page, 'Run').click();
	}
	await expect(stateOf(page)).toHaveText('Ended · level done');
	const panel = panelOf(page, 12);
	await expect(panel).toBeVisible();
	await expect(panel.getByText('3 maps passed', { exact: true })).toBeVisible();
	const steps = await stepsRun(page);
	await expect(
		panel.getByText(`3 lines · ${String(steps)} steps on the last map`, { exact: true })
	).toBeVisible();
	await expect(panel.getByRole('listitem')).toHaveText([
		'repeat',
		'if',
		'front_is_clear()',
		'forward()'
	]);
});

test('After the last level of the game, All levels is the main button', async ({ page }) => {
	await openLevel(page, 68, { before: 'the-snail', level: 'escape-the-maze' });
	await writeCode(page, ESCAPE);
	for (const map of [1, 2, 3]) {
		await page.getByRole('tab', { name: `Map ${String(map)}` }).click();
		await control(page, 'Run').click();
	}
	await expect(stateOf(page)).toHaveText('Ended · level done');
	const panel = panelOf(page, 68);
	await expect(panel).toBeVisible();
	const home = panel.getByRole('button', { name: 'All levels' });
	await expect(home).toBeFocused();
	await expect(panel.getByRole('button', { name: 'Stay on this level' })).toBeVisible();
	await expect(panel.getByRole('link', { name: 'All levels' })).toHaveCount(0);
	await page.keyboard.press('Enter');
	await expect(page).toHaveURL(/\/levels$/);
});

test.describe('For a learner who asked for less motion', () => {
	test.use({ reducedMotion: 'reduce' });

	test('the head of the panel is the logo at once, nothing moving', async ({ page }) => {
		await passAroundTheCorner(page);
		const head = successHead(panelOf(page, 2));
		await expect(head).toBeVisible();
		expect(await head.evaluate((element) => element.getAnimations({ subtree: true }).length)).toBe(
			0
		);
	});
});
