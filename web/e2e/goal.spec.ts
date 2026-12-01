// The bubble of the goal of a level (see Level screen in specs.md): it opens by itself the first
// time a level opens, the code keeping the keyboard, and never again; the place of the level, its
// number and **Level › Goal** open it; Escape, ×, a press elsewhere, **Let's go**, a program that
// starts and the command menu close it; the keys of a goal stand on their caps. On the first
// levels of the website, First steps and Mixed-up lines (`web/levels/chapters.toml`).
import type { Page } from '@playwright/test';
import { codeOf, codeText, expect, keyCaps, panelOf, test, writeCode } from './test-support.ts';

/** The title of the first level, which its bubble says, and which its place shows. */
const FIRST = 'First steps';

/**
 * Opens the level of this number by its address, in a browser whose progress holds `levels`, as
 * the progress saves them, by their stable names, once the code can be typed.
 */
async function openLevel(page: Page, number: number, levels: object = {}): Promise<void> {
	await page.goto('');
	await page.evaluate((saved) => {
		localStorage.setItem('stepwise.progress', JSON.stringify({ levels: saved, version: 1 }));
	}, levels);
	await page.goto(`levels/${String(number)}`);
	await expect(codeOf(page)).toBeVisible();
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

test('The goal gives the keys of the screen to its text, each on its cap, never the name of its row', async ({
	page
}) => {
	const done = { done: true, passed: {} };
	await openLevel(page, 3, { 'first-steps': done, 'around-the-corner': done });
	const bubble = bubbleOf(page, 'Mixed-up lines');
	await expect(bubble).toBeVisible();

	expect(await keyCaps(bubble)).toEqual([
		['Alt', '↑'],
		['Alt', '↓']
	]);
	await expect(bubble).not.toContainText('move-line');
});
