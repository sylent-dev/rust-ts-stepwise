// The drawer of the manual on the level screen (see Manual in specs.md): F1, and **Help › Look up
// in the manual**, open it over the map and the panels at the word of the language at the cursor
// of the code, its text holding the keyboard, or on its search for no word. It shows the entry and
// what follows it in its section, the place in the manual at the top of its text. A link of its
// text and a result of its search show their place in the drawer. Escape closes it, from the code
// as from the drawer, one thing at a time, and × too, the code taking the keyboard back; a program
// that starts closes it, and so does another level. Its search keeps Ctrl+Z, which never undoes
// in the code. At the speed **Instant**, so that a program ends at once.
import type { Locator, Page } from '@playwright/test';
import {
	codeOf,
	codeText,
	control,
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

/** The drawer, by its name. */
function drawerOf(page: Page): Locator {
	return page.getByRole('complementary', { name: 'Manual', exact: true });
}

/** The block of its text, which scrolls, the place at its top. */
function textOf(page: Page): Locator {
	return drawerOf(page).locator('.text:has(> .place)');
}

/** The place in the manual, at the top of its text. */
function placeOf(page: Page): Locator {
	return textOf(page).locator('> .place');
}

/** The field of its search. */
function searchOf(page: Page): Locator {
	return drawerOf(page).getByRole('combobox', { name: 'Search the manual' });
}

/** Puts the cursor of the code at the start of the text of line `number`, from 1, and presses F1. */
async function lookUpLine(page: Page, number: number): Promise<void> {
	await lineOf(page, number).click();
	await page.keyboard.press('Home');
	await page.keyboard.press('F1');
}

const CODE = 'forward()\nrepeat 4:\n    break\n\n';

test('F1 on a word of the language opens the drawer at its entry, the place at the top, its text holding the keyboard, which the arrows scroll', async ({
	page
}) => {
	await openFirstLevel(page, CODE);
	await expect(drawerOf(page)).toBeHidden();

	await lookUpLine(page, 1);
	await expect(drawerOf(page)).toBeVisible();
	await expect(placeOf(page)).toHaveText('Manual › 2. Commands › Move');
	// The entry and what follows it, without what comes before it: the lead of the section.
	const entries = drawerOf(page).getByRole('heading', { level: 3 });
	await expect(entries.first()).toHaveText('forward()');
	await expect(drawerOf(page).getByRole('heading', { level: 1 })).toHaveCount(0);
	await expect(textOf(page)).toBeFocused();
	await page.keyboard.press('ArrowDown');
	await expect.poll(() => textOf(page).evaluate((text) => text.scrollTop)).toBeGreaterThan(0);

	// Another word, from the code, from the top of its text: a part, which its heading names.
	await lookUpLine(page, 3);
	await expect(placeOf(page)).toHaveText('Manual › 5. Loops');
	await expect(drawerOf(page).getByRole('heading', { level: 2 }).first()).toHaveText('break');
	await expect(textOf(page)).toBeFocused();
	expect(await textOf(page).evaluate((text) => text.scrollTop)).toBe(0);
});

test('F1 on no word opens the drawer on its search, at the start of the manual, then at the place it showed last', async ({
	page
}) => {
	await openFirstLevel(page, CODE);
	await lookUpLine(page, 4);
	await expect(drawerOf(page)).toBeVisible();
	await expect(searchOf(page)).toBeFocused();
	await expect(placeOf(page)).toHaveText('Manual › 1. Your first program');

	await page.keyboard.press('Escape');
	await lookUpLine(page, 1);
	await expect(placeOf(page)).toHaveText('Manual › 2. Commands › Move');
	await page.keyboard.press('Escape');
	await lookUpLine(page, 4);
	await expect(searchOf(page)).toBeFocused();
	await expect(placeOf(page)).toHaveText('Manual › 2. Commands › Move');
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
	await expect(searchOf(page)).toHaveValue('');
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
	await expect(searchOf(page)).toBeFocused();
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
	await expect(placeOf(page)).toHaveText('Manual › 9. Errors');
	await expect(drawerOf(page).getByRole('heading', { level: 2 }).first()).toHaveText('SyntaxError');
	await expect(textOf(page)).toBeFocused();
	expect(page.url()).toBe(address);

	await searchOf(page).fill('turn_right');
	await page.keyboard.press('Enter');
	await expect(placeOf(page)).toHaveText('Manual › 2. Commands › Move');
	await expect(drawerOf(page).getByRole('heading', { level: 3 }).first()).toHaveText(
		'turn_right()'
	);
	await expect(searchOf(page)).toHaveValue('');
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
	await expect(searchOf(page)).toBeFocused();
	await page.keyboard.type('loop');
	await page.keyboard.press('ControlOrMeta+z');
	await expect(searchOf(page)).not.toHaveValue('loop');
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

test('Help › Look up in the manual does as F1, which the panel of the shortcuts lists in its group Manual', async ({
	page
}) => {
	await openFirstLevel(page, CODE);
	await lineOf(page, 2).click();
	await page.keyboard.press('Home');
	await menuName(page, 'Help').click();
	await page.getByRole('menuitem', { name: 'Look up in the manual' }).click();
	await expect(placeOf(page)).toHaveText('Manual › 5. Loops');
	await expect(drawerOf(page).getByRole('heading', { level: 2 }).first()).toHaveText('repeat');
	await expect(textOf(page)).toBeFocused();

	await page.keyboard.press('Escape');
	await menuName(page, 'Help').click();
	await page.getByRole('menuitem', { name: 'Keyboard shortcuts' }).click();
	const panel = page.getByRole('dialog', { name: 'Keyboard shortcuts' });
	await expect(shortcutKeys(panel, 'Look up in the manual')).toHaveText('F1');
});
