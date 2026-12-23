// The bubble of the goal of a level (see Level screen in specs.md): it opens by itself the first
// time a level opens, the code keeping the keyboard, and never again; the place of the level, its
// number and **Level › Goal** open it; Escape, ×, a press elsewhere, **Let's go**, a program that
// starts and the command menu close it; its goal draws its code on its chip; its column New lists
// what the level brings, each word a link to its entry of the manual and each command with its
// keys on their caps, and grows to its longest word; **Read the manual** opens the manual at the
// place of the level, in a tab of its own. On levels of the website, First steps, Around the
// corner, A long way, Bug hunt, Blue doors and Two sunny squares (`web/levels/chapters.toml`).
import type { Page } from '@playwright/test';
import {
	codeOf,
	codeText,
	expect,
	keyCaps,
	openLevelWith,
	panelOf,
	test,
	writeCode
} from './test-support.ts';

/** The title of the first level, which its bubble says, and which its place shows. */
const FIRST = 'First steps';

/**
 * Opens the level of this number by its address, in a browser whose progress holds `levels`, as
 * the progress saves them, by their stable names, once the code can be typed.
 */
async function openLevel(
	page: Page,
	number: number,
	levels: Record<string, unknown> = {}
): Promise<void> {
	await openLevelWith(page, number, levels, { instant: false, replace: true });
}

/** The first level, whose goal has opened by itself already. */
async function openFirstSeen(page: Page): Promise<void> {
	await openLevel(page, 1, { 'first-steps': { goalSeen: true } });
	await expect(bubbleOf(page)).toBeHidden();
}

/** The bubble of the goal, by the title of its level, which the robot says. */
function bubbleOf(page: Page, title = FIRST) {
	return page.getByRole('dialog', { name: title });
}

/** The place of the level in the header, by its title: the button that opens its goal. */
function placeOf(page: Page, title = FIRST) {
	return page.getByRole('heading', { level: 1 }).getByRole('button', { name: title });
}

test('The goal opens by itself the first time a level opens, the code keeping the keyboard, and never again', async ({
	page
}) => {
	await openLevel(page, 1);
	const bubble = bubbleOf(page);
	await expect(bubble).toBeVisible();
	await expect(bubble).toContainText('Bring the robot onto the square, three cells ahead.');
	await expect(codeOf(page)).toBeFocused();

	await page.keyboard.press('End');
	await page.keyboard.type('X');
	await expect.poll(() => codeText(page)).toContain('X');
	await expect(bubble).toBeVisible();

	await page.reload();
	await expect(codeOf(page)).toBeVisible();
	await expect(bubble).toBeHidden();
});

test('The place and the number of the level open the goal and close it, the keyboard staying in the code; Escape, ×, and a press elsewhere close it', async ({
	page
}) => {
	await openFirstSeen(page);
	const bubble = bubbleOf(page);
	await codeOf(page).click();

	await placeOf(page).click();
	await expect(bubble).toBeVisible();
	await expect(placeOf(page)).toHaveAttribute('aria-expanded', 'true');
	await expect(codeOf(page)).toBeFocused();
	await page.keyboard.press('Escape');
	await expect(bubble).toBeHidden();

	const number = page.getByRole('button', { name: 'Level 1: show the goal' });
	await number.click();
	await expect(bubble).toBeVisible();
	await number.click();
	await expect(bubble).toBeHidden();

	await placeOf(page).click();
	await bubble.getByRole('button', { name: 'Close' }).click();
	await expect(bubble).toBeHidden();
	await expect(codeOf(page)).toBeFocused();

	await placeOf(page).click();
	await panelOf(page, 'Console').click();
	await expect(bubble).toBeHidden();

	// The command menu opens at the cursor, which the bubble would cover.
	await codeOf(page).click();
	await placeOf(page).click();
	await page.keyboard.press('Control+Space');
	await expect(bubble).toBeHidden();
});

test('The keys open the goal from the place of the level, on Let’s go, which gives the keyboard to the code', async ({
	page
}) => {
	await openFirstSeen(page);
	const bubble = bubbleOf(page);
	const start = bubble.getByRole('button', { name: 'Let’s go' });

	await placeOf(page).focus();
	await page.keyboard.press('Enter');
	await expect(bubble).toBeVisible();
	await expect(start).toBeFocused();
	await page.keyboard.press('Escape');
	await expect(bubble).toBeHidden();
	await expect(placeOf(page)).toBeFocused();

	await page.keyboard.press('Enter');
	await expect(start).toBeFocused();
	await page.keyboard.press('Enter');
	await expect(bubble).toBeHidden();
	await expect(codeOf(page)).toBeFocused();
});

test('Level › Goal opens the goal, the keyboard going back to the code, and a program that starts closes it', async ({
	page
}) => {
	await openFirstSeen(page);
	const bubble = bubbleOf(page);
	// A program that the checks let start: a comment alone is refused, and starts nothing.
	await writeCode(page, 'forward()\n');
	await codeOf(page).click();

	await page.getByRole('menuitem', { name: 'Level', exact: true }).click();
	await page.getByRole('menu').getByRole('menuitem', { name: 'Goal', exact: true }).click();
	await expect(bubble).toBeVisible();
	await expect(codeOf(page)).toBeFocused();

	await page.keyboard.press('ControlOrMeta+Enter');
	await expect(bubble).toBeHidden();
});

test('Read the manual opens the manual at the place of the level, in a tab of its own, the code keeping the keyboard', async ({
	page,
	context
}) => {
	await openLevel(page, 4, { 'mixed-up-lines': { done: true, passed: {} } });
	const bubble = bubbleOf(page, 'A long way');
	await expect(bubble).toBeVisible();
	await expect(codeOf(page)).toBeFocused();
	const read = bubble.getByRole('link', { name: 'Read the manual' });
	// A screen reader hears that it opens another tab; the eye sees the name alone.
	await expect(read).toHaveAccessibleName('Read the manual (opens in another browser tab)');
	await expect(read.locator('.said')).toHaveCSS('clip-path', 'inset(50%)');
	const [manual] = await Promise.all([context.waitForEvent('page'), read.click()]);
	await expect(manual).toHaveURL(/\/manual\/loops#repeat$/);
	await expect(manual.getByRole('heading', { level: 1 })).toHaveText('5. Loops');
	await expect(
		manual
			.getByRole('navigation', { name: 'Sections of the manual' })
			.locator('[aria-current="location"]')
	).toHaveText('repeat');
	// The bubble blocks nothing: it stays, and the code keeps the keyboard.
	await expect(bubble).toBeVisible();
	await expect(codeOf(page)).toBeFocused();
});

test('The goal draws its code on its chip, without its backticks', async ({ page }) => {
	await openLevel(page, 48, { 'fizz-buzz': { done: true, passed: {} } });
	const bubble = bubbleOf(page, 'Two sunny squares');
	await expect(bubble).toBeVisible();
	const goal = bubble.getByText('Write the function');
	await expect(goal.locator('code')).toHaveText(['square()']);
	await expect(goal).not.toContainText('`');
});

test('The column New lists what the level brings, each word on its chip and each command with its keys on their caps; a level that brings nothing has none', async ({
	page
}) => {
	await openLevel(page, 1);
	const column = bubbleOf(page).getByRole('group', { name: 'New' });
	await expect(column).toBeVisible();
	// Each word says to a screen reader that it opens another tab.
	await expect(column.getByRole('listitem')).toHaveText([
		/^#\s*\(opens in another browser tab\)$/,
		/^forward\(\)\s*\(opens in another browser tab\)$/,
		/^Run\s*Ctrl\s*\+\s*Enter$/
	]);
	await expect(column.locator('code')).toHaveText(['#', 'forward()']);
	await expect(column.locator('strong')).toHaveText(['Run']);
	expect(await keyCaps(column)).toEqual([['Ctrl', 'Enter']]);
	// The cross on the column closes the bubble as it does without it.
	await bubbleOf(page).getByRole('button', { name: 'Close' }).click();
	await expect(bubbleOf(page)).toBeHidden();

	// Bug hunt, level 6, brings nothing: its goal takes the whole width.
	const done = { done: true, passed: {} };
	const before = [
		'first-steps',
		'around-the-corner',
		'mixed-up-lines',
		'a-long-way',
		'step-by-step'
	];
	await openLevel(page, 6, Object.fromEntries(before.map((name) => [name, done])));
	await expect(bubbleOf(page, 'Bug hunt')).toBeVisible();
	await expect(bubbleOf(page, 'Bug hunt').getByRole('group', { name: 'New' })).toHaveCount(0);
});

test('Each word of the column New opens its entry of the manual, in amber, in the tab of the manual, the code keeping the keyboard', async ({
	page,
	context
}) => {
	await openLevel(page, 16, { 'no-red-left': { done: true, passed: {} } });
	const bubble = bubbleOf(page, 'Blue doors');
	await expect(bubble).toBeVisible();
	const links = bubble.getByRole('group', { name: 'New' }).getByRole('link');
	await expect(links).toHaveCount(4);
	const places = await links.evaluateAll((all) =>
		all.map((link) => [
			link.querySelector('code')?.textContent,
			link.getAttribute('href'),
			link.getAttribute('target')
		])
	);
	const leadsTo = (place: string) => expect.stringMatching(new RegExp(`/manual/${place}$`));
	expect(places).toEqual([
		['left_is_clear()', leadsTo('commands#left_is_clear'), 'stepwise-manual'],
		['right_is_clear()', leadsTo('commands#right_is_clear'), 'stepwise-manual'],
		['not', leadsTo('conditions#and-or-not'), 'stepwise-manual'],
		['and', leadsTo('conditions#and-or-not'), 'stepwise-manual']
	]);
	const not = links.filter({ hasText: /^not/ });
	await expect(not).toHaveAccessibleName('not (opens in another browser tab)');
	// In amber, as a link of the manual, and in the white of the side under the pointer.
	await expect(not.locator('code')).toHaveCSS('color', 'rgb(255, 179, 0)');
	await not.hover();
	await expect(not.locator('code')).toHaveCSS('color', 'rgb(255, 255, 255)');

	const [manual] = await Promise.all([context.waitForEvent('page'), not.click()]);
	await expect(manual).toHaveURL(/\/manual\/conditions#and-or-not$/);
	await expect(manual.getByRole('heading', { level: 1 })).toHaveText('4. Conditions');
	// The bubble blocks nothing: it stays, and the code keeps the keyboard.
	await expect(bubble).toBeVisible();
	await expect(codeOf(page)).toBeFocused();
});

test('The column New grows to its longest word: no chip of Blue doors leaves it', async ({
	page
}) => {
	await openLevel(page, 16, { 'no-red-left': { done: true, passed: {} } });
	const column = bubbleOf(page, 'Blue doors').getByRole('group', { name: 'New' });
	await expect(column.locator('code')).toHaveText([
		'left_is_clear()',
		'right_is_clear()',
		'not',
		'and'
	]);
	const outside = await column.evaluate((side) => {
		const right =
			side.getBoundingClientRect().right - parseFloat(getComputedStyle(side).paddingRight);
		return [...side.querySelectorAll('code')]
			.filter((chip) => chip.getBoundingClientRect().right > right)
			.map((chip) => chip.textContent);
	});
	expect(outside).toEqual([]);
});

test('A press on the chapter of the place opens the goal: the whole place is its button', async ({
	page
}) => {
	await openFirstSeen(page);
	const chapter = await page.getByRole('banner').getByText('Hello, robot').boundingBox();
	if (!chapter) throw new Error('the chapter of the place is not drawn');
	await page.mouse.click(chapter.x + chapter.width / 2, chapter.y + chapter.height / 2);
	await expect(bubbleOf(page)).toBeVisible();
});

test('Escape in a menu of the header, or under a panel, leaves the goal open; a menu that the keyboard opens stands over it', async ({
	page
}) => {
	await openFirstSeen(page);
	const bubble = bubbleOf(page);
	await placeOf(page).focus();
	await page.keyboard.press('Enter');
	await expect(bubble).toBeVisible();

	const help = page.getByRole('menuitem', { name: 'Help', exact: true });
	const shortcuts = page.getByRole('menu').getByRole('menuitem', { name: 'Keyboard shortcuts' });
	await help.focus();
	await page.keyboard.press('Enter');
	await expect(shortcuts).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(shortcuts).toBeHidden();
	await expect(bubble).toBeVisible();

	await page.keyboard.press('Enter');
	await page.keyboard.press('End');
	await page.keyboard.press('Enter');
	const panel = page.getByRole('dialog', { name: 'Keyboard shortcuts' });
	await expect(panel).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(panel).toBeHidden();
	await expect(bubble).toBeVisible();

	// The row of the menu lies partly over the bubble: the press reaches it there.
	await help.focus();
	await page.keyboard.press('Enter');
	const row = await shortcuts.boundingBox();
	const over = await bubble.boundingBox();
	if (!row || !over) throw new Error('the row or the bubble is not drawn');
	expect(row.x + row.width).toBeGreaterThan(over.x + 8);
	expect(row.y).toBeGreaterThan(over.y);
	await shortcuts.click({ position: { x: row.width - 4, y: row.height / 2 } });
	await expect(panel).toBeVisible();
});

test('Next level opens the goal of a level never opened, the keyboard in its code; a level whose goal has shown closes the bubble left open', async ({
	page
}) => {
	await openLevel(page, 1, { 'first-steps': { done: true, passed: {}, goalSeen: true } });
	const level = page.getByRole('menuitem', { name: 'Level', exact: true });
	await level.click();
	await page.getByRole('menu').getByRole('menuitem', { name: 'Next level', exact: true }).click();
	const second = bubbleOf(page, 'Around the corner');
	await expect(second).toBeVisible();
	await expect(codeOf(page)).toBeFocused();

	// With the keys, so that no press elsewhere closes the bubble first: Goal, then Previous level.
	// The pointer first leaves the place of the rows, where it would light one of them.
	await page.mouse.move(0, 0);
	await level.focus();
	await page.keyboard.press('Enter');
	await page.keyboard.press('ArrowDown');
	await page.keyboard.press('Enter');
	await expect(page.getByRole('heading', { level: 1 })).toHaveText(FIRST);
	await expect(bubbleOf(page)).toBeHidden();
	await expect(second).toBeHidden();
});

test('The goal, as it opens, closes the command menu, which it would cover', async ({ page }) => {
	await openFirstSeen(page);
	const commands = page.getByRole('listbox', { name: 'Commands' });
	await codeOf(page).click();
	await page.keyboard.press('Control+Space');
	await expect(commands).toBeVisible();

	await placeOf(page).click();
	await expect(bubbleOf(page)).toBeVisible();
	await expect(commands).toBeHidden();
});
