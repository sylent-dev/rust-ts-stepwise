// Where a word of the code leads (see Code editor in specs.md): holding Ctrl underlines the word
// under the pointer when it leads somewhere, under a hand, Cmd on a computer of Apple; a click on
// a word of the language opens its entry in the drawer of the manual, the code keeping the
// keyboard and its cursor, and a click on a name of the program puts the cursor at its
// declaration, as F1 does at the cursor. While the command menu is open, F1 opens the entry of
// the command chosen in the drawer, or its search for a name of the program; the line of the keys
// of the menu says it.
import type { Page } from '@playwright/test';
import {
	codeOf,
	cursorOf,
	drawerOf,
	drawerPlaceOf,
	drawerSearchOf,
	drawerTextOf,
	expect,
	levelsDone,
	lineOf,
	litPadlocks,
	menuName,
	openLevelWith,
	padlocks,
	shortcutKeys,
	test,
	writeCode
} from './test-support.ts';

/** The first level, whose goal has opened by itself already, the code `code` written in it. */
async function openFirstLevel(page: Page, code: string): Promise<void> {
	await openLevelWith(page, 1, { 'first-steps': { goalSeen: true, legendSeen: true } });
	await writeCode(page, code);
}

const CODE =
	'let steps = 2\nfunction walk(length):\n    repeat length:\n        forward()\nwalk(steps)\n';

/** A place of the window. */
interface Point {
	x: number;
	y: number;
}

/** The middle of the first `word` of line `number` of the code, in the window. */
async function wordPoint(page: Page, number: number, word: string): Promise<Point> {
	return lineOf(page, number).evaluate((line, searched) => {
		const start = line.textContent.indexOf(searched);
		const range = document.createRange();
		const walker = document.createTreeWalker(line, NodeFilter.SHOW_TEXT);
		let passed = 0;
		for (let node = walker.nextNode(); node; node = walker.nextNode()) {
			const length = node.textContent?.length ?? 0;
			if (start >= passed && start < passed + length) range.setStart(node, start - passed);
			const end = start + searched.length;
			if (end > passed && end <= passed + length) range.setEnd(node, end - passed);
			passed += length;
		}
		const box = range.getBoundingClientRect();
		return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
	}, word);
}

/** The word underlined under the pointer. */
function underlined(page: Page) {
	return page.locator('.cm-content .code-link');
}

/** Clicks the first `word` of line `number` of the code with the key held, then lets it go. */
async function clickWord(page: Page, number: number, word: string, key = 'Control') {
	const { x, y } = await wordPoint(page, number, word);
	await page.mouse.move(x, y);
	await page.keyboard.down(key);
	await page.mouse.click(x, y);
	await page.keyboard.up(key);
}

/** Puts the cursor of the code at line `number`, column `column`, both from 1. */
async function putCursor(page: Page, number: number, column: number): Promise<void> {
	await lineOf(page, number).click();
	await page.keyboard.press('Home');
	for (let moved = 1; moved < column; moved += 1) await page.keyboard.press('ArrowRight');
}

test('Holding Ctrl underlines the word under the pointer that leads somewhere, under a hand', async ({
	page
}) => {
	await openFirstLevel(page, CODE);
	const forward = await wordPoint(page, 4, 'forward');
	await page.mouse.move(forward.x, forward.y);
	await expect(underlined(page)).toHaveCount(0);

	// The key goes down without the pointer moving: the word under it is underlined at once.
	await page.keyboard.down('Control');
	await expect(underlined(page)).toHaveText('forward');
	await expect(underlined(page)).toHaveCSS('cursor', 'pointer');

	// A name of the program that leads to its declaration, and one that leads nowhere.
	const walk = await wordPoint(page, 5, 'walk');
	await page.mouse.move(walk.x, walk.y);
	await expect(underlined(page)).toHaveText('walk');
	const number = await wordPoint(page, 1, '2');
	await page.mouse.move(number.x, number.y);
	await expect(underlined(page)).toHaveCount(0);

	// The whole height of a line finds its words, its spacing included.
	const fourth = await lineOf(page, 4).boundingBox();
	if (!fourth) throw new Error('The line 4 of the code is not drawn.');
	await page.mouse.move(forward.x, fourth.y + fourth.height - 1);
	await expect(underlined(page)).toHaveText('forward');
	await page.mouse.move(forward.x, fourth.y + 1);
	await expect(underlined(page)).toHaveText('forward');

	// Past the end of a line, nothing is under the pointer.
	await page.mouse.move(forward.x, forward.y);
	await expect(underlined(page)).toHaveText('forward');
	await page.mouse.move(fourth.x + fourth.width - 20, forward.y);
	await expect(underlined(page)).toHaveCount(0);

	await page.mouse.move(forward.x, forward.y);
	await expect(underlined(page)).toHaveText('forward');
	await page.keyboard.up('Control');
	await expect(underlined(page)).toHaveCount(0);

	// Shift with Ctrl selects up to the pointer: nothing is underlined.
	await page.keyboard.down('Control');
	await page.keyboard.down('Shift');
	await expect(underlined(page)).toHaveCount(0);
	await page.keyboard.up('Shift');
	await page.keyboard.up('Control');
});

test('Ctrl+click on a word of the language opens its entry in the drawer, the code keeping the keyboard and its cursor', async ({
	page
}) => {
	await openFirstLevel(page, CODE);
	await putCursor(page, 1, 4);
	await expect(cursorOf(page)).toHaveText('Ln 1, Col 4');

	await clickWord(page, 4, 'forward');
	await expect(drawerOf(page)).toBeVisible();
	await expect(drawerPlaceOf(page)).toHaveText('Manual › 2. Commands › Move');
	await expect(drawerOf(page).getByRole('heading', { level: 3 }).first()).toHaveText('forward()');
	await expect(codeOf(page)).toBeFocused();
	await expect(cursorOf(page)).toHaveText('Ln 1, Col 4');

	// Another word, the drawer open: it shows its place, and the code still keeps the keyboard.
	await clickWord(page, 3, 'repeat');
	await expect(drawerPlaceOf(page)).toHaveText('Manual › 5. Loops');
	await expect(codeOf(page)).toBeFocused();

	// From the search of the drawer, which holds the keyboard: the code takes it back.
	await drawerSearchOf(page).click();
	await clickWord(page, 1, 'let');
	await expect(drawerPlaceOf(page)).toHaveText('Manual › 6. Variables');
	await expect(codeOf(page)).toBeFocused();
	await expect(cursorOf(page)).toHaveText('Ln 1, Col 4');

	// The command menu open, Ctrl+click closes it, so that one help shows at a time.
	const commands = page.getByRole('listbox', { name: 'Commands' });
	await putCursor(page, 6, 1);
	await page.keyboard.press('Control+Space');
	await expect(commands).toBeVisible();
	await clickWord(page, 3, 'repeat');
	await expect(commands).toBeHidden();
	await expect(drawerPlaceOf(page)).toHaveText('Manual › 5. Loops');
	await expect(codeOf(page)).toBeFocused();
	await expect(cursorOf(page)).toHaveText('Ln 6, Col 1');

	// A plain click puts the cursor there, as always.
	const forward = await wordPoint(page, 4, 'forward');
	await page.mouse.click(forward.x, forward.y);
	await expect(cursorOf(page)).toHaveText(/^Ln 4, Col (9|1\d)$/);
});

test('Ctrl+click on a name of the program puts the cursor at its declaration, the code holding the keyboard', async ({
	page
}) => {
	await openFirstLevel(page, CODE);

	await clickWord(page, 5, 'walk');
	await expect(cursorOf(page)).toHaveText('Ln 2, Col 10');
	await expect(codeOf(page)).toBeFocused();
	await clickWord(page, 5, 'steps');
	await expect(cursorOf(page)).toHaveText('Ln 1, Col 5');
	await clickWord(page, 3, 'length');
	await expect(cursorOf(page)).toHaveText('Ln 2, Col 15');
	await expect(drawerOf(page)).toBeHidden();

	// On a name that leads nowhere, the click is a click: the cursor goes there.
	await clickWord(page, 2, 'walk');
	await expect(cursorOf(page)).toHaveText(/^Ln 2, Col 1[0-3]$/);
});

test('F1 on a name of the program puts the cursor at its declaration; on the name of a declaration, it opens the search of the drawer', async ({
	page
}) => {
	await openFirstLevel(page, CODE);

	await putCursor(page, 5, 3);
	await page.keyboard.press('F1');
	await expect(cursorOf(page)).toHaveText('Ln 2, Col 10');
	await expect(codeOf(page)).toBeFocused();
	await expect(drawerOf(page)).toBeHidden();

	// Just after a variable, as after a word just typed.
	await putCursor(page, 5, 11);
	await page.keyboard.press('F1');
	await expect(cursorOf(page)).toHaveText('Ln 1, Col 5');

	await putCursor(page, 2, 10);
	await page.keyboard.press('F1');
	await expect(drawerOf(page)).toBeVisible();
	await expect(drawerSearchOf(page)).toBeFocused();
});

test('F1 in the command menu opens the entry of the command chosen in the drawer, and its search for a name of the program; the line of the keys says it', async ({
	page
}) => {
	await openFirstLevel(page, 'let sides = 0\n\n');
	const commands = page.getByRole('listbox', { name: 'Commands' });
	await putCursor(page, 2, 1);
	await page.keyboard.press('Control+Space');
	await expect(commands.getByRole('option', { selected: true })).toHaveText('forward()');
	await expect(page.getByText('F1 manual')).toBeVisible();

	await page.keyboard.press('F1');
	await expect(drawerPlaceOf(page)).toHaveText('Manual › 2. Commands › Move');
	await expect(drawerOf(page).getByRole('heading', { level: 3 }).first()).toHaveText('forward()');
	await expect(drawerTextOf(page)).toBeFocused();
	await expect(commands).toBeHidden();

	await page.keyboard.press('Escape');
	await expect(codeOf(page)).toBeFocused();
	await page.keyboard.type('sid');
	await page.keyboard.press('Control+Space');
	await expect(commands.getByRole('option', { selected: true })).toHaveText('sides');
	await page.keyboard.press('F1');
	await expect(drawerSearchOf(page)).toBeFocused();
	await expect(commands).toBeHidden();
});

test('The underline follows the code that scrolls under the pointer, the key held', async ({
	page
}) => {
	const lines = Array.from({ length: 40 }, (_, index) => (index % 2 ? 'turn_left()' : 'forward()'));
	await openFirstLevel(page, `${lines.join('\n')}\n`);
	// The code written, the editor shows its end: back to its top.
	const scroller = page.locator('.cm-scroller');
	await scroller.evaluate((box) => {
		box.scrollTop = 0;
	});
	await expect.poll(() => scroller.evaluate((box) => box.scrollTop)).toBe(0);
	await expect(lineOf(page, 1)).toHaveText('forward()');
	const forward = await wordPoint(page, 1, 'forward');
	await page.mouse.move(forward.x, forward.y);
	await page.keyboard.down('Control');
	await expect(underlined(page)).toHaveText('forward');

	// One line down, without the pointer moving: the word under it is the next one.
	const height = (await lineOf(page, 1).boundingBox())?.height ?? 0;
	await scroller.evaluate((box, by) => {
		box.scrollTop += by;
	}, height);
	await expect(underlined(page)).toHaveText('turn_left');
	await page.keyboard.up('Control');
});

test('Ctrl+click on a locked line follows its word, and lights no padlock', async ({ page }) => {
	// Two sunny squares, whose last four lines are locked: `forward()` on its line 4.
	await openLevelWith(page, 48, {
		...levelsDone(['fizz-buzz']),
		'two-sunny-squares': { goalSeen: true, legendSeen: true }
	});
	await expect(padlocks(page)).toHaveCount(4);
	// A plain click there lights its padlock, which then fades out.
	const forward = await wordPoint(page, 4, 'forward');
	await page.mouse.click(forward.x, forward.y);
	await expect(litPadlocks(page)).toHaveCount(1);
	await expect(litPadlocks(page)).toHaveCount(0);

	// The cursor on the locked line, Ctrl+click there lights nothing: a padlock would light at
	// once, in the click itself, and stay lit for most of a second.
	await clickWord(page, 4, 'forward');
	expect(await litPadlocks(page).count()).toBe(0);
	await expect(drawerPlaceOf(page)).toHaveText('Manual › 2. Commands › Move');
});

test('The panel of the shortcuts lists Ctrl+click under Manual', async ({ page }) => {
	await openFirstLevel(page, CODE);
	await menuName(page, 'Help').click();
	await page.getByRole('menuitem', { name: 'Keyboard shortcuts' }).click();
	const panel = page.getByRole('dialog', { name: 'Keyboard shortcuts' });
	await expect(shortcutKeys(panel, 'Look up with the mouse')).toHaveText('Ctrl+click');
});

test.describe('on a computer of Apple', () => {
	test.beforeEach(async ({ page }) => {
		await page.addInitScript(() => {
			Object.defineProperty(navigator, 'platform', { get: () => 'MacIntel' });
		});
	});

	test('Cmd+click follows a word, which Ctrl leaves alone, and the panel says Cmd+click', async ({
		page
	}) => {
		await openFirstLevel(page, CODE);
		const forward = await wordPoint(page, 4, 'forward');
		await page.mouse.move(forward.x, forward.y);
		await page.keyboard.down('Control');
		await expect(underlined(page)).toHaveCount(0);
		await page.keyboard.up('Control');

		await clickWord(page, 5, 'walk', 'Meta');
		await expect(cursorOf(page)).toHaveText('Ln 2, Col 10');

		await menuName(page, 'Help').click();
		await page.getByRole('menuitem', { name: 'Keyboard shortcuts' }).click();
		const panel = page.getByRole('dialog', { name: 'Keyboard shortcuts' });
		await expect(shortcutKeys(panel, 'Look up with the mouse')).toHaveText('Cmd+click');
	});
});
