// The drawer of the manual on the level screen (see Manual in specs.md): F1, and **Help › Manual
// beside the code**, open it over the map and the panels at the word of the language at the cursor
// of the code, its text holding the keyboard, or on its search for no word. It shows the entry and
// what follows it in its section, the place in the manual at the top of its text. A link of its
// text and a result of its search show their place in the drawer. Escape closes it, from the code
// as from the drawer, one thing at a time, and × too, the code taking the keyboard back; so does F1,
// but for a learner back in the code on another word, which the drawer then shows; a program
// that starts closes it, and so does another level. Its search keeps Ctrl+Z, which never undoes
// in the code. At the speed **Instant**, so that a program ends at once.
import type { Page } from '@playwright/test';
import {
	codeOf,
	codeText,
	control,
	drawerOf,
	drawerPlaceOf,
	drawerSearchOf,
	drawerTextOf,
	expect,
	lineOf,
	menuName,
	openLevelWith,
	shortcutKeys,
	stateOf,
	test,
	writeCode
} from './test-support.ts';

/** The first level, whose goal has opened by itself already, the code `code` written in it. */
async function openFirstLevel(page: Page, code: string): Promise<void> {
	await openLevelWith(page, 1, { 'first-steps': { goalSeen: true, legendSeen: true } });
	await writeCode(page, code);
}

/**
 * Puts the cursor of the code at the start of the text of line `number`, from 1, presses F1, and
 * waits until the drawer has taken the keyboard, which it does once it has read the manual.
 */
async function lookUpLine(page: Page, number: number): Promise<void> {
	await lineOf(page, number).click();
	await page.keyboard.press('Home');
	await page.keyboard.press('F1');
	await expect(codeOf(page)).not.toBeFocused();
}

const CODE = 'forward()\nrepeat 4:\n    break\n\n';

test('F1 on a word of the language opens the drawer at its entry, the place at the top, its text holding the keyboard, which the arrows scroll', async ({
	page
}) => {
	await openFirstLevel(page, CODE);
	await expect(drawerOf(page)).toBeHidden();

	await lookUpLine(page, 1);
	await expect(drawerOf(page)).toBeVisible();
	await expect(drawerPlaceOf(page)).toHaveText('Manual › 2. Commands › Move');
	// The entry and what follows it, without what comes before it: the lead of the section.
	const entries = drawerOf(page).getByRole('heading', { level: 3 });
	await expect(entries.first()).toHaveText('forward()');
	await expect(drawerOf(page).getByRole('heading', { level: 1 })).toHaveCount(0);
	await expect(drawerTextOf(page)).toBeFocused();
	await page.keyboard.press('ArrowDown');
	await expect.poll(() => drawerTextOf(page).evaluate((text) => text.scrollTop)).toBeGreaterThan(0);

	// Another word, from the code, from the top of its text: a part, which its heading names.
	await lookUpLine(page, 3);
	await expect(drawerPlaceOf(page)).toHaveText('Manual › 5. Loops');
	await expect(drawerOf(page).getByRole('heading', { level: 2 }).first()).toHaveText('break');
	await expect(drawerTextOf(page)).toBeFocused();
	expect(await drawerTextOf(page).evaluate((text) => text.scrollTop)).toBe(0);
});

test('F1 on no word opens the drawer on its search, at the start of the manual, then at the place it showed last', async ({
	page
}) => {
	await openFirstLevel(page, CODE);
	await lookUpLine(page, 4);
	await expect(drawerOf(page)).toBeVisible();
	await expect(drawerSearchOf(page)).toBeFocused();
	await expect(drawerPlaceOf(page)).toHaveText('Manual › 1. Your first program');

	await page.keyboard.press('Escape');
	await lookUpLine(page, 1);
	await expect(drawerPlaceOf(page)).toHaveText('Manual › 2. Commands › Move');
	await page.keyboard.press('Escape');
	await lookUpLine(page, 4);
	await expect(drawerSearchOf(page)).toBeFocused();
	await expect(drawerPlaceOf(page)).toHaveText('Manual › 2. Commands › Move');
});

test('Escape closes the drawer from the drawer as from the code, after the search it empties, and × too; the code takes the keyboard back', async ({
	page
}) => {
	await openFirstLevel(page, CODE);

	await lookUpLine(page, 1);
	await page.keyboard.press('Escape');
	await expect(drawerOf(page)).toBeHidden();
	await expect(codeOf(page)).toBeFocused();

	// A click in the code leaves the drawer open, and Escape there closes it.
	await lookUpLine(page, 1);
	await lineOf(page, 2).click();
	await expect(drawerOf(page)).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(drawerOf(page)).toBeHidden();
	await expect(codeOf(page)).toBeFocused();

	await lookUpLine(page, 1);
	await drawerOf(page).getByRole('button', { name: 'Close' }).click();
	await expect(drawerOf(page)).toBeHidden();
	await expect(codeOf(page)).toBeFocused();

	// The search empties itself at the first Escape, and the drawer closes at the second one.
	await lookUpLine(page, 4);
	await page.keyboard.type('loop');
	await page.keyboard.press('Escape');
	await expect(drawerSearchOf(page)).toHaveValue('');
	await expect(drawerOf(page)).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(drawerOf(page)).toBeHidden();
	await expect(codeOf(page)).toBeFocused();
});

test('One Escape closes one thing: the command menu or the places of a statement in the code first, then the drawer', async ({
	page
}) => {
	await openFirstLevel(page, CODE);
	const commands = page.getByRole('listbox', { name: 'Commands' });

	// Held down, the key closes the menu alone: its repeats close nothing more.
	await lookUpLine(page, 1);
	await lineOf(page, 4).click();
	await page.keyboard.press('Control+Space');
	await expect(commands).toBeVisible();
	await page.keyboard.down('Escape');
	await page.keyboard.down('Escape');
	await page.keyboard.up('Escape');
	await expect(commands).toBeHidden();
	await expect(drawerOf(page)).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(drawerOf(page)).toBeHidden();

	// A statement inserted, whose places an Escape ends before it closes the drawer.
	await lookUpLine(page, 1);
	await lineOf(page, 4).click();
	await page.keyboard.press('Control+Space');
	await page.keyboard.type('whi');
	await page.keyboard.press('Enter');
	await expect(commands).toBeHidden();
	await page.keyboard.press('Escape');
	await expect(drawerOf(page)).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(drawerOf(page)).toBeHidden();
	await expect(codeOf(page)).toBeFocused();

	// The places stay as the keyboard leaves the code, where an Escape in the drawer doesn't go:
	// it closes the drawer.
	await writeCode(page, CODE);
	await lineOf(page, 4).click();
	await page.keyboard.press('Control+Space');
	await page.keyboard.type('whi');
	await page.keyboard.press('Enter');
	await page.keyboard.press('F1');
	await expect(drawerOf(page)).toBeVisible();
	await expect(codeOf(page)).not.toBeFocused();
	await page.keyboard.press('Escape');
	await expect(drawerOf(page)).toBeHidden();
	await expect(codeOf(page)).toBeFocused();
});

test('Run from the search of the drawer closes it, and gives the keyboard back to the code', async ({
	page
}) => {
	await openFirstLevel(page, CODE);
	await lookUpLine(page, 4);
	await expect(drawerSearchOf(page)).toBeFocused();
	await page.keyboard.type('loop');
	await page.keyboard.press('ControlOrMeta+Enter');
	await expect(stateOf(page)).not.toHaveText('Ready');
	await expect(drawerOf(page)).toBeHidden();
	await expect(codeOf(page)).toBeFocused();
});

test('Run and Step close the drawer, so that the map shows', async ({ page }) => {
	await openFirstLevel(page, CODE);
	await lookUpLine(page, 1);
	await control(page, 'Run').click();
	await expect(stateOf(page)).not.toHaveText('Ready');
	await expect(drawerOf(page)).toBeHidden();

	await control(page, 'Reset').click();
	await lookUpLine(page, 1);
	await control(page, 'Step').click();
	await expect(drawerOf(page)).toBeHidden();
});

test('A link of the drawer and a result of its search show their place in the drawer, the tab staying on the level', async ({
	page
}) => {
	await openFirstLevel(page, CODE);
	const address = page.url();

	await lookUpLine(page, 3);
	await drawerOf(page).getByRole('link', { name: 'an error' }).click();
	await expect(drawerPlaceOf(page)).toHaveText('Manual › 9. Errors');
	await expect(drawerOf(page).getByRole('heading', { level: 2 }).first()).toHaveText('SyntaxError');
	await expect(drawerTextOf(page)).toBeFocused();
	expect(page.url()).toBe(address);

	await drawerSearchOf(page).fill('turn_right');
	await page.keyboard.press('Enter');
	await expect(drawerPlaceOf(page)).toHaveText('Manual › 2. Commands › Move');
	await expect(drawerOf(page).getByRole('heading', { level: 3 }).first()).toHaveText(
		'turn_right()'
	);
	await expect(drawerSearchOf(page)).toHaveValue('');
	expect(page.url()).toBe(address);
});

test('Ctrl+Z in the search of the drawer undoes in the field, never in the code', async ({
	page
}) => {
	await openFirstLevel(page, CODE);
	await lineOf(page, 4).click();
	await page.keyboard.type('turn_left()');
	const written = `${CODE.trimEnd()}\nturn_left()\n`;
	await expect.poll(() => codeText(page)).toBe(written);
	// The empty line under it, where F1 looks up no word.
	await page.keyboard.press('ArrowDown');
	await page.keyboard.press('F1');
	await expect(drawerSearchOf(page)).toBeFocused();
	await page.keyboard.type('loop');
	await page.keyboard.press('ControlOrMeta+z');
	await expect(drawerSearchOf(page)).not.toHaveValue('loop');
	expect(await codeText(page)).toBe(written);
});

test('The drawer takes the place of the bubbles, and the other way round, and closes as another level shows', async ({
	page
}) => {
	await openLevelWith(page, 2, {
		'first-steps': { done: true, passed: {}, goalSeen: true, legendSeen: true },
		'around-the-corner': { goalSeen: true, legendSeen: true }
	});
	await writeCode(page, CODE);
	const legend = page.getByRole('dialog', { name: 'Legend of the map' });
	await page.getByRole('button', { name: 'Legend', exact: true }).click();
	await expect(legend).toBeVisible();
	await lookUpLine(page, 1);
	await expect(drawerOf(page)).toBeVisible();
	await expect(legend).toBeHidden();

	await page.getByRole('button', { name: 'Level 2: show the goal' }).click();
	await expect(page.getByRole('dialog', { name: 'Around the corner' })).toBeVisible();
	await expect(drawerOf(page)).toBeHidden();

	await lookUpLine(page, 1);
	await menuName(page, 'Level').click();
	await page.getByRole('menuitem', { name: 'Previous level' }).click();
	await expect(page).toHaveURL(/\/levels\/1$/);
	await expect(drawerOf(page)).toBeHidden();
});

test('F1 closes the drawer that it has opened, once however long it is held, the code taking the keyboard back', async ({
	page
}) => {
	await openFirstLevel(page, CODE);
	// On a word, the keyboard in the text; then on no word, in the search, with letters typed.
	for (const line of [1, 4]) {
		await lookUpLine(page, line);
		await expect(drawerOf(page)).toBeVisible();
		if (line === 4) await page.keyboard.type('loop');
		await page.keyboard.press('F1');
		await expect(drawerOf(page)).toBeHidden();
		await expect(codeOf(page)).toBeFocused();
	}

	// Held down, it opens the drawer, and goes no further.
	await page.keyboard.down('F1');
	await page.keyboard.down('F1');
	await page.keyboard.down('F1');
	await page.keyboard.up('F1');
	await expect(drawerOf(page)).toBeVisible();
	await expect(drawerSearchOf(page)).toBeFocused();
});

test('Back in the code, F1 on another word shows it in the drawer, and on the word shown, or on none, closes it', async ({
	page
}) => {
	await openFirstLevel(page, CODE);
	const title = drawerOf(page).getByRole('heading', { level: 2 }).first();
	await lookUpLine(page, 1);
	await expect(drawerPlaceOf(page)).toHaveText('Manual › 2. Commands › Move');
	await lookUpLine(page, 2);
	await expect(drawerPlaceOf(page)).toHaveText('Manual › 5. Loops');
	await expect(title).toHaveText('repeat');

	for (const line of [2, 4]) {
		await expect(drawerOf(page)).toBeVisible();
		await lineOf(page, line).click();
		await page.keyboard.press('Home');
		await page.keyboard.press('F1');
		await expect(drawerOf(page)).toBeHidden();
		await expect(codeOf(page)).toBeFocused();
		await lookUpLine(page, 2);
	}
});

test('F1 closes the drawer that has gone to another place, the keyboard neither in it nor in the code', async ({
	page
}) => {
	await openFirstLevel(page, CODE);
	await lookUpLine(page, 3);
	await expect(drawerPlaceOf(page)).toHaveText('Manual › 5. Loops');
	await drawerTextOf(page).getByRole('link').first().click();
	await expect(drawerPlaceOf(page)).not.toHaveText('Manual › 5. Loops');

	// The band of the drawer takes no keyboard: it goes to the page.
	await drawerOf(page).getByText('Manual', { exact: true }).first().click();
	await expect(drawerTextOf(page)).not.toBeFocused();
	await expect(codeOf(page)).not.toBeFocused();
	await page.keyboard.press('F1');
	await expect(drawerOf(page)).toBeHidden();
});

test('Help › Manual beside the code does as F1, which the panel of the shortcuts lists in its group Manual', async ({
	page
}) => {
	await openFirstLevel(page, CODE);
	await lineOf(page, 2).click();
	await page.keyboard.press('Home');
	await menuName(page, 'Help').click();
	await page.getByRole('menuitem', { name: 'Manual beside the code' }).click();
	await expect(drawerPlaceOf(page)).toHaveText('Manual › 5. Loops');
	await expect(drawerOf(page).getByRole('heading', { level: 2 }).first()).toHaveText('repeat');
	await expect(drawerTextOf(page)).toBeFocused();

	await page.keyboard.press('Escape');
	await menuName(page, 'Help').click();
	await page.getByRole('menuitem', { name: 'Keyboard shortcuts' }).click();
	const panel = page.getByRole('dialog', { name: 'Keyboard shortcuts' });
	await expect(shortcutKeys(panel, 'Manual beside the code')).toHaveText('F1');
});
