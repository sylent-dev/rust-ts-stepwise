// The legend of the map (see Map in specs.md): the button **Legend**, against the right end of the
// row above the map, and **Help › Legend of the map** open it in a bubble under the button, which
// lists the elements of the map shown, those that the level shows first marked *New*. Escape, × or
// a press elsewhere closes it, but in the row above the map, where a tab shows another map under
// it; a program that starts closes it, and it takes the place of the bubble of the goal, and the
// other way round. The button carries a dot until the legend of a level that brings new elements
// has been seen, which the progress keeps. At the speed **Instant**, so that a program ends at once.
import type { Locator, Page } from '@playwright/test';
import {
	codeOf,
	control,
	expect,
	openSandbox,
	panelOf,
	stateOf,
	test,
	writeCode
} from './test-support.ts';

/**
 * Opens the level numbered `number`, its progress and the one of the others as `levels` says, at
 * the speed **Instant**, once the code can be typed. The progress is saved once, in a browser that
 * has none yet: a reload keeps what the page has saved since.
 */
async function openLevel(page: Page, number: number, levels: object): Promise<void> {
	await page.addInitScript(() => {
		localStorage.setItem('stepwise.settings', JSON.stringify({ speed: 'instant', version: 1 }));
	});
	await page.goto('');
	await page.evaluate((saved) => {
		if (localStorage.getItem('stepwise.progress') !== null) return;
		localStorage.setItem('stepwise.progress', JSON.stringify({ levels: saved, version: 1 }));
	}, levels);
	await page.goto(`levels/${String(number)}`);
	await expect(codeOf(page)).toBeVisible();
}

/** The first level, First steps, whose goal has opened by itself already. */
async function openFirstLevel(page: Page, progress: object = {}): Promise<void> {
	await openLevel(page, 1, { 'first-steps': { goalSeen: true, ...progress } });
}

/** First delivery, the first level of Carry, which brings the item and its slot. */
async function openFirstDelivery(page: Page): Promise<void> {
	await openLevel(page, 25, {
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

/** What the browser keeps of the legend of the first level: whether it has been seen. */
async function legendSeen(page: Page): Promise<unknown> {
	return page.evaluate(() => {
		const saved: unknown = JSON.parse(localStorage.getItem('stepwise.progress') ?? 'null');
		if (typeof saved !== 'object' || saved === null || !('levels' in saved)) return undefined;
		const { levels } = saved;
		if (typeof levels !== 'object' || levels === null || !('first-steps' in levels))
			return undefined;
		const level: unknown = Object.entries(levels).find(([name]) => name === 'first-steps')?.[1];
		if (typeof level !== 'object' || level === null || !('legendSeen' in level)) return undefined;
		return level.legendSeen;
	});
}

/** The elements of the map of the first level, all new there. */
const FIRST_ELEMENTS = ['Floor', 'Wall', 'Robot', 'Where to stand', 'Goal not met'];

test('The first level marks every element new, and its button carries a dot until its legend has opened, a reload included', async ({
	page
}) => {
	await openFirstLevel(page);
	await expect(page.locator('.dot')).toBeVisible();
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
	await expect(page.locator('.dot')).toBeHidden();
	await expect(buttonOf(page)).toHaveAccessibleDescription('');
	expect(await legendSeen(page)).toBe(true);

	await page.reload();
	await expect(codeOf(page)).toBeVisible();
	await expect(legendOf(page)).toBeHidden();
	await expect(page.locator('.dot')).toBeHidden();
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

test('The keys open the legend on its button, Tab goes into it, and as it closes the keyboard goes back to the button', async ({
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
	const close = legendOf(page).getByRole('button', { name: 'Close' });
	await expect(close).toBeFocused();
	await page.keyboard.press('Escape');
	await expect(legendOf(page)).toBeHidden();
	await expect(buttonOf(page)).toBeFocused();

	await page.keyboard.press('Enter');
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
	const place = page
		.getByRole('heading', { level: 1 })
		.getByRole('button', { name: 'First steps' });

	await buttonOf(page).click();
	await place.click();
	await expect(goal).toBeVisible();
	await expect(legendOf(page)).toBeHidden();

	await page.getByRole('menuitem', { name: 'Help', exact: true }).click();
	await page.getByRole('menu').getByRole('menuitem', { name: 'Legend of the map' }).click();
	await expect(legendOf(page)).toBeVisible();
	await expect(goal).toBeHidden();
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

test('The sandbox has its legend, without a dot nor an element marked new', async ({ page }) => {
	await openSandbox(page);
	await expect(page.locator('.dot')).toBeHidden();
	await buttonOf(page).click();
	expect(await listed(page)).toEqual(['Floor', 'Wall', 'Paint', 'Item', 'Robot']);
	expect(await marked(page)).toEqual([]);
});
