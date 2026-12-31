// The drawer of the manual on the level screen (see Manual in specs.md): F1, and **Help › Manual
// beside the code**, open it over the map and the panels at the word of the language at the cursor
// of the code, its text holding the keyboard, or on its search for no word, over the whole list of
// the sections. It shows the entry and what follows it in its section, the place in the manual at
// the top of its text, a link to the next section at its end. A link of its text or of its list, and
// a result of its search, show their place in the drawer. The list folds beside the text into its
// pictures, whose menus lead to the parts, by the pointer as by the keys, and unfolds as the search
// takes the keyboard. Escape closes it, from the code as from the drawer, one thing at a time, and
// × too, the code taking the keyboard back; so does F1, but for a learner back in the code on
// another word, which the drawer then shows; a program that starts closes it, and so does another
// level. Its search keeps Ctrl+Z, which never undoes in the code. At the speed **Instant**, so that
// a program ends at once.
import type { Locator, Page } from '@playwright/test';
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

/** The list of the sections of the drawer. */
function sectionsOf(page: Page): Locator {
	return drawerOf(page).getByRole('navigation', { name: 'Sections of the manual' });
}

/** The link of the list to the section titled `title`, whether its title shows or its picture alone. */
function sectionLink(page: Page, title: string): Locator {
	return sectionsOf(page).getByRole('link', { name: title, exact: true });
}

/** The link to the part titled `title` in the menu that shows beside the pictures. */
function partLink(page: Page, title: string): Locator {
	return sectionsOf(page).locator('.menu').getByRole('link', { name: title, exact: true });
}

/** Waits until the list shows whole, as wide as the drawer, or folded into its pictures. */
async function expectList(page: Page, shown: 'whole' | 'folded'): Promise<void> {
	const width = () => sectionsOf(page).evaluate((list) => list.getBoundingClientRect().width);
	if (shown === 'folded') await expect.poll(width).toBe(58);
	else await expect.poll(width).toBeGreaterThan(500);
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
	await expect(drawerPlaceOf(page)).toHaveText('2. Commands › Move');
	// The entry and what follows it, without what comes before it: the lead of the section.
	const entries = drawerOf(page).getByRole('heading', { level: 3 });
	await expect(entries.first()).toHaveText('forward()');
	await expect(drawerOf(page).getByRole('heading', { level: 1 })).toHaveCount(0);
	await expect(drawerTextOf(page)).toBeFocused();
	await page.keyboard.press('ArrowDown');
	await expect.poll(() => drawerTextOf(page).evaluate((text) => text.scrollTop)).toBeGreaterThan(0);

	// Another word, from the code, from the top of its text: a part, which its heading names.
	await lookUpLine(page, 3);
	await expect(drawerPlaceOf(page)).toHaveText('5. Loops');
	await expect(drawerOf(page).getByRole('heading', { level: 2 }).first()).toHaveText('break');
	await expect(drawerTextOf(page)).toBeFocused();
	expect(await drawerTextOf(page).evaluate((text) => text.scrollTop)).toBe(0);
});

test('F1 on no word opens the drawer on its search, over the whole list of the sections, until one is chosen', async ({
	page
}) => {
	await openFirstLevel(page, CODE);
	await lookUpLine(page, 4);
	await expect(drawerSearchOf(page)).toBeFocused();
	await expectList(page, 'whole');
	// Nothing read yet: no text under the list.
	await expect(drawerTextOf(page)).toHaveCount(0);
	await expect(sectionsOf(page).locator('.section')).toHaveCount(10);
	await sectionLink(page, '5. Loops').click();
	await expectList(page, 'folded');
	await expect(drawerOf(page).getByRole('heading', { level: 1 })).toHaveText('5. Loops');
	await expect(drawerTextOf(page)).toBeFocused();
	// The whole section: its title says its place.
	await expect(drawerPlaceOf(page)).toBeHidden();
	await expect(sectionLink(page, '5. Loops')).toHaveAttribute('aria-current', 'page');

	// Again on no word: the whole list over the section read, which one Escape closes.
	await page.keyboard.press('Escape');
	await lookUpLine(page, 4);
	await expect(drawerSearchOf(page)).toBeFocused();
	await expectList(page, 'whole');
	await expect(drawerTextOf(page)).toBeHidden();
	await expect(sectionLink(page, '5. Loops')).toHaveAttribute('aria-current', 'page');
	await page.keyboard.press('Escape');
	await expect(drawerOf(page)).toBeHidden();
});

test('The search taking the keyboard unfolds the list over the text, which Escape, or its section, brings back where it was left', async ({
	page
}) => {
	await openFirstLevel(page, CODE);
	await lookUpLine(page, 1);
	await expectList(page, 'folded');
	await drawerTextOf(page).evaluate((text) => {
		text.scrollTop = 700;
	});
	const left = () => drawerTextOf(page).evaluate((text) => text.scrollTop);

	await drawerSearchOf(page).click();
	await expectList(page, 'whole');
	await expect(drawerTextOf(page)).toBeHidden();
	await page.keyboard.press('Escape');
	await expectList(page, 'folded');
	await expect(drawerTextOf(page)).toBeFocused();
	expect(await left()).toBe(700);

	await drawerSearchOf(page).click();
	await expectList(page, 'whole');
	await sectionLink(page, '2. Commands').click();
	await expectList(page, 'folded');
	expect(await left()).toBe(700);

	// The picture of the section read, the list folded: its text from its start.
	await sectionLink(page, '2. Commands').click();
	await expect(drawerOf(page).getByRole('heading', { level: 1 })).toHaveText('2. Commands');
	expect(await left()).toBe(0);
});

test('A picture under the pointer shows the menu of its section, its name first, which leads to its parts', async ({
	page
}) => {
	await openFirstLevel(page, CODE);
	await lookUpLine(page, 1);
	await expectList(page, 'folded');
	const menus = sectionsOf(page).locator('.menu:visible');
	await expect(menus).toHaveCount(0);

	await sectionLink(page, '5. Loops').hover();
	await expect(menus).toHaveCount(1);
	await expect(menus.locator('a')).toHaveText([
		'5. Loops',
		'repeat',
		'while',
		'break',
		'A program that never ends'
	]);
	await partLink(page, 'while').click();
	await expect(drawerPlaceOf(page)).toHaveText('5. Loops');
	await expect(drawerOf(page).getByRole('heading', { level: 2 }).first()).toHaveText('while');
	// Chosen: the menu goes, the pointer still over it.
	await expect(menus).toHaveCount(0);

	// The last section: its menu goes up as far as its parts need, inside the drawer.
	await sectionLink(page, '10. The map').hover();
	await expect(menus.locator('a').first()).toHaveText('10. The map');
	const inside = () =>
		menus.evaluate((menu) => {
			const drawer = menu.closest('aside')?.getBoundingClientRect();
			return drawer !== undefined && menu.getBoundingClientRect().bottom <= drawer.bottom;
		});
	await expect.poll(inside).toBe(true);

	// The part read, marked in the menu of its section.
	await sectionLink(page, '5. Loops').hover();
	await expect(partLink(page, 'while')).toHaveAttribute('aria-current', 'location');
	await drawerTextOf(page).hover();
	await expect(menus).toHaveCount(0);
});

test('Once a section is chosen, its picture shows no menu until the pointer has gone to another one, whose menu shows', async ({
	page
}) => {
	await openFirstLevel(page, CODE);
	await lookUpLine(page, 4);
	await expectList(page, 'whole');
	const menus = sectionsOf(page).locator('.menu:visible');
	const pictures = sectionsOf(page).locator('.picture');

	// From the whole list, then from the menu of a picture.
	await pictures.nth(2).click();
	await expectList(page, 'folded');
	await pictures.nth(2).hover({ position: { x: 12, y: 12 } });
	await expect(menus).toHaveCount(0);
	await pictures.nth(3).hover();
	await expect(menus.locator('a').first()).toHaveText('4. Conditions');
	await pictures.nth(2).hover();
	await expect(menus.locator('a').first()).toHaveText('3. Indentation and blocks');

	await pictures.nth(4).hover();
	await partLink(page, 'break').click();
	await expect(menus).toHaveCount(0);
	await pictures.nth(5).hover();
	await expect(menus.locator('a').first()).toHaveText('6. Variables');

	// An example goes on playing under a menu.
	await drawerTextOf(page).getByRole('button', { name: 'Run the example' }).first().click();
	await pictures.nth(6).hover();
	await expect(menus.locator('a').first()).toHaveText('7. Functions');
	await expect(
		drawerTextOf(page).getByRole('button', { name: 'Stop and put the map back' })
	).toBeVisible();
});

test('The list, whole again, forgets the menu that showed beside its pictures', async ({
	page
}) => {
	await openFirstLevel(page, CODE);
	await lookUpLine(page, 4);
	await expect(drawerSearchOf(page)).toBeFocused();
	await page.keyboard.type('rep');
	await expectList(page, 'folded');
	const menus = sectionsOf(page).locator('.menu:visible');
	const pictures = sectionsOf(page).locator('.picture');
	await pictures.nth(3).hover();
	await expect(menus.locator('a').first()).toHaveText('4. Conditions');

	// The letters erased, then typed again, the pointer on another picture meanwhile.
	for (let letter = 0; letter < 3; letter++) await page.keyboard.press('Backspace');
	await expectList(page, 'whole');
	await expect(menus).toHaveCount(0);
	// Where a menu will stand: at the edge of the column, which the list, as it folds, goes back to.
	await expect(sectionsOf(page).locator('.menu').first()).toHaveCSS('left', '58px');
	await pictures.nth(6).hover();
	await page.keyboard.type('rep');
	await expectList(page, 'folded');
	await expect(menus).toHaveCount(0);
	await pictures.nth(7).hover();
	await expect(menus.locator('a').first()).toHaveText('8. Conventions');
});

test('A section chosen with the keyboard shows its menu as soon as the pointer comes to its picture', async ({
	page
}) => {
	await openFirstLevel(page, CODE);
	await lookUpLine(page, 4);
	await expect(drawerSearchOf(page)).toBeFocused();
	await page.keyboard.press('ArrowDown');
	await page.keyboard.press('ArrowDown');
	await page.keyboard.press('Enter');
	await expectList(page, 'folded');
	await sectionLink(page, '2. Commands').hover();
	await expect(partLink(page, 'Move')).toBeVisible();
});

test('The menu whose part has the keyboard stays, wherever the pointer goes', async ({ page }) => {
	await openFirstLevel(page, CODE);
	await lookUpLine(page, 1);
	await expectList(page, 'folded');
	// As it closes, a menu stays in sight for a moment: read from its attribute.
	const names = sectionsOf(page).locator('.menu:not([hidden]) .name');
	const pictures = sectionsOf(page).locator('.picture');
	await drawerSearchOf(page).focus();
	await page.keyboard.press('Escape');
	await expect(drawerTextOf(page)).toBeFocused();
	// The pointer from the right to the left: another menu would come at once, without a rest.
	await pictures.nth(1).hover({ position: { x: 46, y: 30 } });
	await sectionLink(page, '2. Commands').focus();
	await page.keyboard.press('ArrowRight');
	await expect(partLink(page, 'Move')).toBeFocused();

	await pictures.nth(6).hover({ position: { x: 12, y: 12 } });
	await expect(names).toHaveText('2. Commands');
	await expect(partLink(page, 'Move')).toBeFocused();
	await drawerTextOf(page).hover();
	await expect(names).toHaveText('2. Commands');
	await expect(partLink(page, 'Move')).toBeFocused();
	await page.keyboard.press('ArrowDown');
	await expect(partLink(page, 'Paint')).toBeFocused();

	// Nor does the menu go as another window takes the keyboard, which leaves its link the active
	// one: the event that a browser sends then, since Playwright keeps its pages in front.
	await partLink(page, 'Paint').dispatchEvent('focusout');
	await expect(names).toHaveText('2. Commands');
	await expect(partLink(page, 'Paint')).toBeFocused();

	// Back on its picture, the pointer shows the menus again.
	await page.keyboard.press('Escape');
	await expect(sectionLink(page, '2. Commands')).toBeFocused();
	await pictures.nth(6).hover();
	await expect(names).toHaveText('7. Functions');
	await expect(sectionLink(page, '2. Commands')).toBeFocused();
});

test('The arrows go from the search to the sections, to their parts and back, and Escape one thing at a time', async ({
	page
}) => {
	await openFirstLevel(page, CODE);
	await lookUpLine(page, 4);
	await expect(drawerSearchOf(page)).toBeFocused();
	await page.keyboard.press('ArrowDown');
	await expect(sectionLink(page, '1. Getting started')).toBeFocused();
	await page.keyboard.press('ArrowUp');
	await expect(drawerSearchOf(page)).toBeFocused();
	await page.keyboard.press('ArrowDown');
	await page.keyboard.press('ArrowDown');
	await page.keyboard.press('Enter');
	await expect(drawerOf(page).getByRole('heading', { level: 1 })).toHaveText('2. Commands');
	await expect(drawerTextOf(page)).toBeFocused();

	// Folded, a picture that the keyboard is on shows its menu.
	await sectionLink(page, '2. Commands').focus();
	await page.keyboard.press('ArrowDown');
	await expect(sectionLink(page, '3. Indentation and blocks')).toBeFocused();
	await page.keyboard.press('ArrowUp');
	await expect(partLink(page, 'Move')).toBeVisible();
	await page.keyboard.press('ArrowRight');
	await expect(partLink(page, 'Move')).toBeFocused();
	await page.keyboard.press('ArrowDown');
	await expect(partLink(page, 'Paint')).toBeFocused();
	await page.keyboard.press('Escape');
	await expect(sectionLink(page, '2. Commands')).toBeFocused();
	await page.keyboard.press('ArrowRight');
	await page.keyboard.press('ArrowDown');
	await page.keyboard.press('Enter');
	await expect(drawerPlaceOf(page)).toHaveText('2. Commands');
	await expect(drawerOf(page).getByRole('heading', { level: 2 }).first()).toHaveText('Paint');
	await page.keyboard.press('Escape');
	await expect(drawerOf(page)).toBeHidden();
});

test('The place over the text leads to its whole section, and the end of the text to the next one', async ({
	page
}) => {
	await openFirstLevel(page, CODE);
	await lookUpLine(page, 1);
	await drawerPlaceOf(page).getByRole('link', { name: '2. Commands' }).click();
	await expect(drawerOf(page).getByRole('heading', { level: 1 })).toHaveText('2. Commands');
	const next = drawerTextOf(page).getByRole('link', { name: /^Next section/ });
	await expect(next).toContainText('3. Indentation and blocks');
	await next.click();
	await expect(drawerOf(page).getByRole('heading', { level: 1 })).toHaveText(
		'3. Indentation and blocks'
	);

	// The last section leads nowhere further.
	await sectionLink(page, '10. The map').click();
	await expect(drawerOf(page).getByRole('heading', { level: 1 })).toHaveText('10. The map');
	await expect(next).toHaveCount(0);
});

test('In the drawer of the smallest window, a code keeps its map beside it, but for one too wide, and an example stops once its text goes', async ({
	page
}) => {
	await openFirstLevel(page, CODE);
	await lookUpLine(page, 2);
	const examples = drawerTextOf(page).locator('div.example');
	const first = examples.first();
	await expect(first.locator('.map')).toBeVisible();
	const beside = (example: Locator) =>
		example.evaluate((block) => {
			const code = block.querySelector('.code')?.getBoundingClientRect();
			const map = block.querySelector('.map')?.getBoundingClientRect();
			return code !== undefined && map !== undefined && map.left >= code.right;
		});
	expect(await beside(first)).toBe(true);

	await first.getByRole('button', { name: 'Run the example' }).click();
	const stop = first.locator('button[aria-label="Stop and put the map back"]');
	await expect(stop).toBeVisible();
	await drawerSearchOf(page).click();
	await expect(stop).toHaveCount(0);

	// A code of 34 characters, over the 32 that hold beside the map.
	await sectionLink(page, '4. Conditions').click();
	const wide = examples.filter({ hasText: 'open on the right' });
	await expect(wide.locator('.map')).toBeVisible();
	expect(await beside(wide)).toBe(false);
	expect(await beside(first)).toBe(true);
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

	// So does an Escape pressed elsewhere in the drawer: the letters, the whole list, the drawer.
	await lookUpLine(page, 1);
	await drawerSearchOf(page).click();
	await page.keyboard.type('loop');
	await expectList(page, 'folded');
	await sectionLink(page, '2. Commands').focus();
	await page.keyboard.press('Escape');
	await expect(drawerSearchOf(page)).toHaveValue('');
	await expect(drawerSearchOf(page)).toBeFocused();
	await expectList(page, 'whole');
	await page.keyboard.press('Escape');
	await expect(drawerTextOf(page)).toBeFocused();
	await page.keyboard.press('Escape');
	await expect(drawerOf(page)).toBeHidden();
});

test('A screen reader knows the status of the search before the first letter, so that it says the first number of results', async ({
	page
}) => {
	await openFirstLevel(page, CODE);
	await lookUpLine(page, 4);
	const status = drawerOf(page).getByRole('status');
	await expect(status).toHaveCount(1);
	await expect(status).toHaveText('');
	await page.keyboard.type('repeat');
	await expect(status).toHaveText(/results$/);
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
	await expect(drawerPlaceOf(page)).toHaveText('9. Errors');
	await expect(drawerOf(page).getByRole('heading', { level: 2 }).first()).toHaveText('SyntaxError');
	await expect(drawerTextOf(page)).toBeFocused();
	expect(page.url()).toBe(address);

	await drawerSearchOf(page).fill('turn_right');
	await page.keyboard.press('Enter');
	await expect(drawerPlaceOf(page)).toHaveText('2. Commands › Move');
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
	await expect(drawerPlaceOf(page)).toHaveText('2. Commands › Move');
	await lookUpLine(page, 2);
	await expect(drawerPlaceOf(page)).toHaveText('5. Loops');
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
	await expect(drawerPlaceOf(page)).toHaveText('5. Loops');
	await drawerOf(page).getByRole('link', { name: 'an error' }).click();
	await expect(drawerPlaceOf(page)).toHaveText('9. Errors');

	// The band of the drawer takes no keyboard: it goes to the page.
	await drawerOf(page).click({ position: { x: 300, y: 4 } });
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
	await expect(drawerPlaceOf(page)).toHaveText('5. Loops');
	await expect(drawerOf(page).getByRole('heading', { level: 2 }).first()).toHaveText('repeat');
	await expect(drawerTextOf(page)).toBeFocused();

	await page.keyboard.press('Escape');
	await menuName(page, 'Help').click();
	await page.getByRole('menuitem', { name: 'Keyboard shortcuts' }).click();
	const panel = page.getByRole('dialog', { name: 'Keyboard shortcuts' });
	await expect(shortcutKeys(panel, 'Manual beside the code')).toHaveText('F1');
});
