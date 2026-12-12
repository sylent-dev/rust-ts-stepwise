// The legend of the map (see Map in specs.md): the button **Legend**, against the right end of the
// row above the map, and **Help › Legend of the map** open it in a bubble under the button, which
// lists the elements of the map shown, those that the level shows first marked *New*. Escape, × or
// a press elsewhere closes it, but on its button and on a tab of the maps, which shows another map
// under it; a program that starts closes it, and so does another level; it takes the place of the
// bubble of the goal and of the command menu, and the other way round. The button carries a dot
// until the legend of a level that brings new elements has been seen, which the progress keeps.
// *The map in the manual* opens the section of the manual in a tab of its own. At the speed
// **Instant**, so that a program ends at once.
import type { Locator, Page } from '@playwright/test';
import {
	codeOf,
	control,
	expect,
	openLevelWith,
	openSandbox,
	panelOf,
	savedLevel,
	stateOf,
	test,
	writeCode
} from './test-support.ts';

/** The stable name of the first level, First steps. */
const FIRST = 'first-steps';

/** The first level, whose goal has opened by itself already, its progress as `progress` says. */
async function openFirstLevel(page: Page, progress: object = {}): Promise<void> {
	await openLevelWith(page, 1, { [FIRST]: { goalSeen: true, ...progress } });
}

/** First delivery, the first level of Carry, which brings the item and its slot. */
async function openFirstDelivery(page: Page): Promise<void> {
	await openLevelWith(page, 25, {
		'to-the-top': { done: true, passed: {} },
		'first-delivery': { goalSeen: true }
	});
}

/** The legend, by its title. */
function legendOf(page: Page): Locator {
	return page.getByRole('dialog', { name: 'Legend of the map' });
}

/** The button that opens it. */
function buttonOf(page: Page): Locator {
	return page.getByRole('button', { name: 'Legend', exact: true });
}

/** The dot of the button. */
function dotOf(page: Page): Locator {
	return buttonOf(page).locator('.dot');
}

/** The command menu, at the cursor of the code. */
function commandsOf(page: Page): Locator {
	return page.getByRole('listbox', { name: 'Commands' });
}

/**
 * Chooses the row `row` of the menu `menu` of the header with the keys alone, so that no press
 * elsewhere closes a bubble first.
 */
async function chooseWithKeys(page: Page, menu: string, row: string): Promise<void> {
	await page.getByRole('menuitem', { name: menu, exact: true }).press('Enter');
	await page.getByRole('menu').getByRole('menuitem', { name: row, exact: true }).press('Enter');
}

/** The names of the elements that the legend lists, in its order. */
async function listed(page: Page): Promise<string[]> {
	return legendOf(page).getByRole('listitem').locator('strong').allTextContents();
}

/** The names of the elements that the legend marks *New*, in its order. */
async function marked(page: Page): Promise<string[]> {
	return legendOf(page)
		.getByRole('listitem')
		.filter({ has: page.locator('.new') })
		.locator('strong')
		.allTextContents();
}

/** The elements of the map of the first level, all new there. */
const FIRST_ELEMENTS = ['Floor', 'Wall', 'Robot', 'Where to stand', 'Goal not met'];

test('The first level marks every element new, and its button carries a dot until its legend has opened, a reload included', async ({
	page
}) => {
	await openFirstLevel(page);
	await expect(dotOf(page)).toBeVisible();
	await expect(buttonOf(page)).toHaveAccessibleDescription('New elements');
	await expect(legendOf(page)).toBeHidden();

	// A click leaves the keyboard in the code.
	await codeOf(page).click();
	await buttonOf(page).click();
	await expect(legendOf(page)).toBeVisible();
	await expect(codeOf(page)).toBeFocused();
	await expect(buttonOf(page)).toHaveAttribute('aria-expanded', 'true');
	expect(await listed(page)).toEqual(FIRST_ELEMENTS);
	expect(await marked(page)).toEqual(FIRST_ELEMENTS);
	await expect(dotOf(page)).toHaveCount(0);
	await expect(buttonOf(page)).toHaveAccessibleDescription('');
	expect(await savedLevel(page, FIRST)).toMatchObject({ legendSeen: true });

	await page.reload();
	await expect(codeOf(page)).toBeVisible();
	await expect(legendOf(page)).toBeHidden();
	await expect(dotOf(page)).toHaveCount(0);
});

test('A level marks the elements that it shows first alone, and the legend follows the tab of the maps, which keeps it open', async ({
	page
}) => {
	await openFirstDelivery(page);
	await buttonOf(page).click();
	expect(await listed(page)).toEqual(['Floor', 'Item', 'Item slot', 'Robot', 'Goal not met']);
	expect(await marked(page)).toEqual(['Item', 'Item slot']);

	// The second map has walls, which the first one hasn't.
	await page.getByRole('tab', { name: 'Map 2' }).click();
	await expect(legendOf(page)).toBeVisible();
	await expect
		.poll(() => listed(page))
		.toEqual(['Floor', 'Wall', 'Item', 'Item slot', 'Robot', 'Goal not met']);
	expect(await marked(page)).toEqual(['Item', 'Item slot']);

	// The row between the tabs and the button is elsewhere: a press halfway between them.
	const tab = await page.getByRole('tab', { name: 'Map 3' }).boundingBox();
	const button = await buttonOf(page).boundingBox();
	if (!tab || !button) throw new Error('the last tab and the button are drawn');
	await page.mouse.click((tab.x + tab.width + button.x) / 2, tab.y + tab.height / 2);
	await expect(legendOf(page)).toBeHidden();
});

test('Escape, × and a press elsewhere close the legend, and so does a program that starts', async ({
	page
}) => {
	await openFirstLevel(page, { legendSeen: true });
	await codeOf(page).click();

	await buttonOf(page).click();
	await page.keyboard.press('Escape');
	await expect(legendOf(page)).toBeHidden();
	await expect(codeOf(page)).toBeFocused();

	await buttonOf(page).click();
	await legendOf(page).getByRole('button', { name: 'Close' }).click();
	await expect(legendOf(page)).toBeHidden();
	await expect(codeOf(page)).toBeFocused();

	// The button closes it again.
	await buttonOf(page).click();
	await buttonOf(page).click();
	await expect(legendOf(page)).toBeHidden();

	await buttonOf(page).click();
	await panelOf(page, 'Console').click();
	await expect(legendOf(page)).toBeHidden();

	await buttonOf(page).click();
	await writeCode(page, 'forward()\n');
	await expect(legendOf(page)).toBeVisible();
	await control(page, 'Run').click();
	await expect(stateOf(page)).toHaveText('Ended · goal not met');
	await expect(legendOf(page)).toBeHidden();
});

test('The keys open the legend on its button, Tab goes into it, its link to the manual then ×, and as it closes the keyboard goes back to the button', async ({
	page
}) => {
	await openFirstLevel(page, { legendSeen: true });
	await buttonOf(page).focus();

	await page.keyboard.press('Enter');
	await expect(legendOf(page)).toBeVisible();
	await expect(buttonOf(page)).toBeFocused();
	await page.keyboard.press('Escape');
	await expect(legendOf(page)).toBeHidden();
	await expect(buttonOf(page)).toBeFocused();

	await page.keyboard.press('Enter');
	await page.keyboard.press('Tab');
	await expect(legendOf(page).getByRole('link', { name: 'The map in the manual' })).toBeFocused();
	await page.keyboard.press('Tab');
	const close = legendOf(page).getByRole('button', { name: 'Close' });
	await expect(close).toBeFocused();
	await page.keyboard.press('Escape');
	await expect(legendOf(page)).toBeHidden();
	await expect(buttonOf(page)).toBeFocused();

	await page.keyboard.press('Enter');
	await page.keyboard.press('Tab');
	await page.keyboard.press('Tab');
	await page.keyboard.press('Enter');
	await expect(legendOf(page)).toBeHidden();
	await expect(buttonOf(page)).toBeFocused();
});

test('The legend takes the place of the bubble of the goal, and the other way round; Help › Legend of the map opens it', async ({
	page
}) => {
	await openFirstLevel(page, { legendSeen: true });
	const goal = page.getByRole('dialog', { name: 'First steps' });

	// With the keys, since a press elsewhere would close either bubble by itself.
	await buttonOf(page).click();
	await chooseWithKeys(page, 'Level', 'Goal');
	await expect(goal).toBeVisible();
	await expect(legendOf(page)).toBeHidden();

	await chooseWithKeys(page, 'Help', 'Legend of the map');
	await expect(legendOf(page)).toBeVisible();
	await expect(goal).toBeHidden();
});

test('The legend takes the place of the command menu, which it would cover, and the other way round', async ({
	page
}) => {
	await openFirstLevel(page, { legendSeen: true });
	// The click on the button leaves the keyboard in the code.
	await codeOf(page).click();
	await buttonOf(page).click();
	await expect(legendOf(page)).toBeVisible();
	await page.keyboard.press('Control+Space');
	await expect(commandsOf(page)).toBeVisible();
	await expect(legendOf(page)).toBeHidden();

	await buttonOf(page).click();
	await expect(legendOf(page)).toBeVisible();
	await expect(commandsOf(page)).toBeHidden();
	await expect(codeOf(page)).toBeFocused();
});

test('Escape closes the legend before the offer of the hint, which waits for the next one', async ({
	page
}) => {
	await openFirstLevel(page, { legendSeen: true, tries: 2 });
	await writeCode(page, 'forward()\n');
	await control(page, 'Run').click();
	const offer = page.getByRole('status').filter({ hasText: 'Stuck?' });
	await expect(offer).toBeVisible();

	await buttonOf(page).click();
	await expect(legendOf(page)).toBeVisible();
	await expect(offer).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(legendOf(page)).toBeHidden();
	await expect(offer).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(offer).toBeHidden();
});

test('Another level closes the legend of the level before', async ({ page }) => {
	await openFirstLevel(page, { legendSeen: true, done: true, passed: {} });
	await buttonOf(page).click();
	await expect(legendOf(page)).toBeVisible();

	await chooseWithKeys(page, 'Level', 'Next level');
	await expect(page.getByRole('heading', { level: 1 })).toContainText('Around the corner');
	await expect(legendOf(page)).toBeHidden();
});

test('The Escape that ends the places of a statement closes the legend too, being the Escape of the code', async ({
	page
}) => {
	await openSandbox(page);
	await writeCode(page, '');
	await page.keyboard.type('rep');
	await page.keyboard.press('Control+Space');
	await page.keyboard.press('Enter');
	await buttonOf(page).click();
	await expect(legendOf(page)).toBeVisible();

	await page.keyboard.press('Escape');
	await expect(legendOf(page)).toBeHidden();
	// The places have ended: Tab leaves the code.
	await page.keyboard.press('Tab');
	await expect(control(page, 'Run')).toBeFocused();
});

test('The map in the manual opens the section The map in a tab of its own, the legend staying open', async ({
	page,
	context
}) => {
	await openFirstLevel(page);
	await buttonOf(page).click();
	const [manual] = await Promise.all([
		context.waitForEvent('page'),
		legendOf(page).getByRole('link', { name: 'The map in the manual' }).click()
	]);
	await expect(manual).toHaveURL(/\/manual\/the-map$/);
	await expect(manual.getByRole('heading', { level: 1 })).toHaveText('10. The map');
	await expect(legendOf(page)).toBeVisible();
	await expect(
		legendOf(page).getByRole('link', { name: 'The map in the manual' })
	).toHaveAccessibleName('The map in the manual (opens in another tab)');
});

test('The sandbox has its legend, without a dot nor an element marked new', async ({ page }) => {
	await openSandbox(page);
	await expect(dotOf(page)).toHaveCount(0);
	await buttonOf(page).click();
	expect(await listed(page)).toEqual(['Floor', 'Wall', 'Paint', 'Item', 'Robot']);
	expect(await marked(page)).toEqual([]);
});
