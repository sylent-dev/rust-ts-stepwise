// The maps of a level and the progress (see Variants in specs.md): the tabs of the maps, the map
// shown in the address, a map passed, the level done, the goals not met. On level 12, Where is the
// wall?, the first level of more than one map: a walk to the wall, on three maps
// (`web/levels/where-is-the-wall.toml`).
import type { Page } from '@playwright/test';
import { codeOf, control, expect, panelOf, stateOf, test, writeCode } from './test-support.ts';

/** The number of the level of these tests. */
const LEVEL = 12;

/** The level before, 11. Oops, wrong row: done, so that the level of these tests is open. */
const BEFORE = 'oops-wrong-row';

/** A program that walks to the wall on the three maps of the level, its solution. */
const WALK = 'repeat 9:\n    if front_is_clear():\n        forward()\n';

/** The stable name of the level of these tests. */
const NAME = 'where-is-the-wall';

/**
 * Opens the level at its address, `levels/12`, followed by `search`, at the speed **Instant**, so
 * that a program ends at once, the level before done, and the goal of the level seen, so that its
 * bubble doesn't open over the tabs of the maps (goal.spec.ts tries it). The progress is saved
 * once, in a browser that has none yet: a reload, or a second tab, keeps what the page has saved
 * since.
 */
async function openLevel(page: Page, search = ''): Promise<void> {
	await page.addInitScript(() => {
		localStorage.setItem('stepwise.settings', JSON.stringify({ speed: 'instant', version: 1 }));
	});
	await page.goto('');
	await page.evaluate(
		({ before, name }) => {
			if (localStorage.getItem('stepwise.progress') !== null) return;
			const levels = { [before]: { done: true, passed: {} }, [name]: { goalSeen: true } };
			localStorage.setItem('stepwise.progress', JSON.stringify({ levels, version: 1 }));
		},
		{ before: BEFORE, name: NAME }
	);
	await page.goto(`levels/${String(LEVEL)}${search}`);
	await expect(codeOf(page)).toBeVisible();
}

/** The tab of a map, by its number. */
function mapTab(page: Page, map: number) {
	return page.getByRole('tab', { name: `Map ${String(map)}` });
}

/** The number of maps of the level. */
const MAPS = 3;

/**
 * Waits until the tabs of the maps in `passed`, and those alone, say that the code as it is now has
 * passed their maps, as a screen reader reads it: their teal shows it.
 */
async function expectPassed(page: Page, passed: number[]): Promise<void> {
	for (let map = 1; map <= MAPS; map += 1) {
		await expect(mapTab(page, map)).toHaveAccessibleDescription(
			passed.includes(map) ? 'Passed with this code' : ''
		);
	}
}

test('A tab shows its map, which the address keeps without a new entry in the history', async ({
	page
}) => {
	await openLevel(page);
	await expect(mapTab(page, 1)).toHaveAttribute('aria-selected', 'true');
	await expect(page.getByRole('tabpanel', { name: 'Map 1' })).toBeVisible();
	const entries = await page.evaluate(() => history.length);

	await mapTab(page, 2).click();
	await expect(mapTab(page, 2)).toHaveAttribute('aria-selected', 'true');
	await expect(page).toHaveURL(/\/levels\/12\?map=2$/);
	expect(await page.evaluate(() => history.length)).toBe(entries);

	await page.reload();
	await expect(mapTab(page, 2)).toHaveAttribute('aria-selected', 'true');

	await mapTab(page, 2).focus();
	await page.keyboard.press('ArrowLeft');
	await expect(mapTab(page, 1)).toHaveAttribute('aria-selected', 'true');
	await expect(mapTab(page, 1)).toBeFocused();
	await expect(page).toHaveURL(/\/levels\/12$/);
});

test('An address with a map that the level doesn’t have shows its first map', async ({ page }) => {
	await openLevel(page, '?map=7');
	await expect(mapTab(page, 1)).toHaveAttribute('aria-selected', 'true');
	await expect(page).toHaveURL(/\/levels\/12$/);
});

test('A map passed turns its tab teal; every map passed with the same code, the level is done', async ({
	page
}) => {
	await openLevel(page);
	await writeCode(page, WALK);
	await control(page, 'Run').click();
	await expect(stateOf(page)).toHaveText('Ended · map 1 passed');
	await expect(panelOf(page, 'Console')).toContainText('Map 1 passed. Try map 2.');
	await expectPassed(page, [1]);

	await mapTab(page, 3).click();
	await expect(stateOf(page)).toHaveText('Ready');
	await expect(panelOf(page, 'Console')).toContainText('Map 1 passed. Try map 2.');
	await control(page, 'Run').click();
	await expect(stateOf(page)).toHaveText('Ended · map 3 passed');
	await expect(panelOf(page, 'Console')).toContainText('Map 3 passed. Try map 2.');
	await expectPassed(page, [1, 3]);

	await mapTab(page, 2).click();
	await control(page, 'Run').click();
	await expect(stateOf(page)).toHaveText('Ended · level done');
	await expect(panelOf(page, 'Console')).toContainText('Map 2 passed. Level done!');
	await expectPassed(page, [1, 2, 3]);

	const saved = await page.evaluate(() => localStorage.getItem('stepwise.progress'));
	expect(JSON.parse(saved ?? 'null')).toEqual({
		levels: {
			[BEFORE]: { done: true, passed: {} },
			[NAME]: {
				done: true,
				passed: { 1: WALK, 2: WALK, 3: WALK },
				goalSeen: true,
				tries: 3,
				hintOffered: false,
				hintShown: false,
				legendSeen: false
			}
		},
		version: 1
	});

	await page.reload();
	await expect(codeOf(page)).toBeVisible();
	await expectPassed(page, [1, 2, 3]);
});

test('A map passed in another tab is passed in this one', async ({ page }) => {
	await openLevel(page);
	await writeCode(page, WALK);
	const other = await page.context().newPage();
	await openLevel(other);
	await writeCode(other, WALK);

	await control(other, 'Run').click();
	await expect(stateOf(other)).toHaveText('Ended · map 1 passed');
	await expectPassed(page, [1]);
});

test('A change of the code takes the teal away, and undoing it brings it back', async ({
	page
}) => {
	await openLevel(page);
	await writeCode(page, WALK);
	await control(page, 'Run').click();
	await expect(stateOf(page)).toHaveText('Ended · map 1 passed');
	await expectPassed(page, [1]);

	await codeOf(page).press('Control+End');
	await codeOf(page).press('Space');
	await expectPassed(page, []);
	await codeOf(page).press('Control+z');
	await expectPassed(page, [1]);
});

test('The console says each goal not met', async ({ page }) => {
	await openLevel(page);
	await writeCode(page, 'forward()\n');
	await control(page, 'Run').click();
	await expect(stateOf(page)).toHaveText('Ended · goal not met');
	await expect(panelOf(page, 'Console')).toContainText(
		'The goal is not met: the robot is not in the right place.'
	);
	await expectPassed(page, []);
});

test('Another tab ends the program as Reset does, and the console keeps what it said', async ({
	page
}) => {
	await openLevel(page);
	await writeCode(page, 'print("Sides")\nwhile true:\n    turn_right()\n');
	await control(page, 'Run').click();
	await expect(stateOf(page)).toHaveText('Running · Reset to edit');

	await mapTab(page, 2).click();
	await expect(stateOf(page)).toHaveText('Ready');
	await expect(control(page, 'Run')).toBeVisible();
	await expect(panelOf(page, 'Console')).toContainText('Sides');
	await codeOf(page).press('Control+End');
	await codeOf(page).pressSequentially('# free');
	await expect(codeOf(page)).toContainText('# free');
});
