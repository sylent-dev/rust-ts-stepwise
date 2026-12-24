// The hint of a level (see Goal in Level screen, specs.md): each program that **Run** starts from
// its beginning is a try, kept in the progress; at the end of the third try that fails, the robot
// offers the hint once, under the place of the level, without taking the keyboard; the word *hint*
// opens the bubble of the goal with the hint shown, which stays; × or Escape refuses the offer, and
// so does a program that starts, **Show hint** then waiting in the bubble, before **Read the
// manual**; the word *manual* opens the manual, the offer staying. On the first level of the
// website, First steps (`web/levels/chapters.toml`), at the speed **Instant**.
import type { Locator, Page } from '@playwright/test';
import {
	codeOf,
	codeText,
	control,
	expect,
	openLevelWith,
	openSandbox,
	savedLevel,
	saveProgress,
	stateOf,
	test,
	writeCode
} from './test-support.ts';

/** The stable name of the first level. */
const NAME = 'first-steps';

/** Its title, which the bubble of its goal says, and which its place shows. */
const TITLE = 'First steps';

/**
 * The words of its hint after its command, as the bubble shows them, without the question mark that
 * ends it: the tests also build a `RegExp` from it, where the mark is a sign.
 */
const HINT = 'where does the robot stop, and why there';

/**
 * The last level, Escape the maze, a level of Challenges, which have no hint: its number, its stable
 * name, its title, and the stable name of the level before it, done so that it is open.
 */
const LAST_LEVEL = {
	number: 70,
	name: 'escape-the-maze',
	title: 'Escape the maze',
	levelBefore: 'christmas-tree'
};

/** A program that ends without meeting the goal of the level, one cell short of three. */
const SHORT = 'forward()\n';

/** A program that passes the level. */
const PASSING = 'forward()\nforward()\nforward()\n';

/**
 * Opens the first level, or the last one when `last`, its goal seen and its progress as `saved`
 * says (its tries, whether the robot offered its hint, whether it was asked, whether the level is
 * done), at the speed **Instant**, so that a program ends at once, once the code can be typed. The
 * progress is saved once, in a browser that has none yet: a reload keeps what the page has saved
 * since.
 */
async function openLevel(
	page: Page,
	saved: Record<string, unknown> = {},
	last = false
): Promise<void> {
	if (last) {
		await openLevelWith(page, LAST_LEVEL.number, {
			[LAST_LEVEL.levelBefore]: { done: true, passed: {} },
			[LAST_LEVEL.name]: { goalSeen: true, ...saved }
		});
	} else {
		await openLevelWith(page, 1, { [NAME]: { goalSeen: true, ...saved } });
	}
}

/** Writes `code`, then runs it with **Run**, until the status bar says how it ended. */
async function runCode(page: Page, code: string, ended: string): Promise<void> {
	await writeCode(page, code);
	await control(page, 'Run').click();
	await expect(stateOf(page)).toHaveText(ended);
}

/** Runs a program that ends without meeting the goal: a try that fails. */
async function failTry(page: Page): Promise<void> {
	await runCode(page, SHORT, 'Ended · goal not met');
}

/** The offer of the robot, by its words. */
function offerOf(page: Page): Locator {
	return page.getByRole('status').filter({ hasText: 'Stuck?' });
}

/** The word of the offer that opens the manual. */
function manualWord(page: Page): Locator {
	return offerOf(page).getByRole('link', { name: 'manual', exact: true });
}

/** The word of the offer that accepts it. */
function hintWord(page: Page): Locator {
	return offerOf(page).getByRole('button', { name: 'hint', exact: true });
}

/** The bubble of the goal, by the title of its level, which the robot says. */
function bubbleOf(page: Page): Locator {
	return page.getByRole('dialog', { name: TITLE });
}

/** The place of the level in the header, by its title: the button that opens its goal. */
function placeOf(page: Page): Locator {
	return page.getByRole('heading', { level: 1 }).getByRole('button', { name: TITLE });
}

/** **Show hint**, in the bubble of the goal. */
function showHint(page: Page): Locator {
	return bubbleOf(page).getByRole('button', { name: 'Show hint' });
}

/** What the progress of the level says of its hint. */
function hintSaved(tries: number, hintOffered: boolean, hintShown = false) {
	return { tries, hintOffered, hintShown };
}

test('Three tries that fail earn the offer, never sooner, and a program that Step started is no try', async ({
	page
}) => {
	await openLevel(page);
	await failTry(page);
	await failTry(page);
	await expect.poll(() => savedLevel(page, NAME)).toMatchObject(hintSaved(2, false));

	// A program that Step starts is no try, even once Resume has played it to its end.
	await control(page, 'Step').click();
	await control(page, 'Resume').click();
	await expect(stateOf(page)).toHaveText('Ended · goal not met');
	await expect(offerOf(page)).toBeHidden();
	await expect.poll(() => savedLevel(page, NAME)).toMatchObject(hintSaved(2, false));

	// The third try: the robot offers the hint, the code keeping the keyboard.
	await failTry(page);
	await expect(offerOf(page)).toContainText(
		'Stuck? The manual may help, or I can give you a hint.'
	);
	await expect.poll(() => savedLevel(page, NAME)).toMatchObject(hintSaved(3, true));
	await expect(codeOf(page)).toBeFocused();
	await page.keyboard.press('End');
	await page.keyboard.type('X');
	await expect.poll(() => codeText(page)).toContain('X');
	await expect(offerOf(page)).toBeVisible();
});

test('The word manual opens the manual at the place of the level, in a tab of its own, and the offer stays', async ({
	page,
	context
}) => {
	await openLevel(page, { tries: 2 });
	await failTry(page);
	// A screen reader hears that it opens another tab, out of the sentence that the offer says.
	await expect(manualWord(page)).toHaveAccessibleDescription('(opens in another browser tab)');
	const [manual] = await Promise.all([context.waitForEvent('page'), manualWord(page).click()]);
	await expect(manual).toHaveURL(/\/manual\/your-first-program$/);
	await expect(manual.getByRole('heading', { level: 1 })).toHaveText('1. Your first program');
	// The manual answers nothing: the offer stays, and the code keeps the keyboard.
	await expect(offerOf(page)).toBeVisible();
	await expect(codeOf(page)).toBeFocused();
	await expect.poll(() => savedLevel(page, NAME)).toMatchObject(hintSaved(3, true));
});

test('Show hint comes before Read the manual under the goal, which stays there once the hint shows', async ({
	page
}) => {
	await openLevel(page, { tries: 3, hintOffered: true });
	await placeOf(page).click();
	const links = bubbleOf(page).locator('.links').locator('a, button');
	// A screen reader hears that the manual opens in another browser tab.
	await expect(links).toHaveText(['Show hint', 'Read the manual (opens in another browser tab)']);
	await showHint(page).click();
	await expect(bubbleOf(page)).toContainText(HINT);
	await expect(links).toHaveText(['Read the manual (opens in another browser tab)']);
});

test('A map passed brings no offer, even from the third try', async ({ page }) => {
	await openLevel(page, { tries: 4 });
	await runCode(page, PASSING, 'Ended · level done');
	await expect(offerOf(page)).toBeHidden();
	await expect.poll(() => savedLevel(page, NAME)).toMatchObject(hintSaved(5, false));
});

test('A code that the checks refuse is a try that fails', async ({ page }) => {
	await openLevel(page, { tries: 2 });
	await writeCode(page, 'forward(\n');
	await control(page, 'Run').click();
	await expect(offerOf(page)).toBeVisible();
	await expect.poll(() => savedLevel(page, NAME)).toMatchObject(hintSaved(3, true));
});

test('The word hint opens the goal with the hint shown, which stays there; the robot never offers it again', async ({
	page
}) => {
	await openLevel(page, { tries: 2 });
	await failTry(page);
	await hintWord(page).click();
	await expect(offerOf(page)).toBeHidden();
	await expect(bubbleOf(page)).toContainText(HINT);
	await expect(showHint(page)).toHaveCount(0);
	await expect(codeOf(page)).toBeFocused();
	await expect.poll(() => savedLevel(page, NAME)).toMatchObject(hintSaved(3, true, true));

	await page.reload();
	await expect(codeOf(page)).toBeVisible();
	await placeOf(page).click();
	await expect(bubbleOf(page)).toContainText(HINT);
	await page.keyboard.press('Escape');
	await failTry(page);
	await expect(offerOf(page)).toBeHidden();
});

test('Escape refuses the offer: Show hint waits in the bubble, and shows the hint in its place', async ({
	page
}) => {
	await openLevel(page, { tries: 2 });
	await failTry(page);
	await page.keyboard.press('Escape');
	await expect(offerOf(page)).toBeHidden();
	await expect.poll(() => savedLevel(page, NAME)).toMatchObject(hintSaved(3, true));
	await failTry(page);
	await expect(offerOf(page)).toBeHidden();

	await placeOf(page).click();
	await expect(bubbleOf(page)).not.toContainText(HINT);
	await showHint(page).click();
	await expect(bubbleOf(page)).toContainText(HINT);
	await expect(showHint(page)).toHaveCount(0);
	await expect.poll(() => savedLevel(page, NAME)).toMatchObject(hintSaved(4, true, true));
});

test('× refuses the offer, and a reload never makes it again', async ({ page }) => {
	await openLevel(page, { tries: 2 });
	await failTry(page);
	await offerOf(page).getByRole('button', { name: 'No, thanks' }).click();
	await expect(offerOf(page)).toBeHidden();
	await expect(codeOf(page)).toBeFocused();
	await page.reload();
	await expect(codeOf(page)).toBeVisible();
	await failTry(page);
	await expect(offerOf(page)).toBeHidden();
	await placeOf(page).click();
	await expect(showHint(page)).toBeVisible();
});

test('A program that starts takes the offer away, and so does the bubble of the goal, which takes its place', async ({
	page
}) => {
	await openLevel(page, { tries: 2 });
	await failTry(page);
	await control(page, 'Step').click();
	await expect(offerOf(page)).toBeHidden();

	await control(page, 'Reset').click();
	await failTry(page);
	await expect(offerOf(page)).toBeHidden();
	await placeOf(page).click();
	await expect(showHint(page)).toBeVisible();
});

test('The bubble of the goal that opens takes the place of the offer', async ({ page }) => {
	await openLevel(page, { tries: 2 });
	await failTry(page);
	await placeOf(page).click();
	await expect(offerOf(page)).toBeHidden();
	await expect(showHint(page)).toBeVisible();
});

test('The command menu takes the offer away, which it would cover', async ({ page }) => {
	await openLevel(page, { tries: 2 });
	await failTry(page);
	await expect(offerOf(page)).toBeVisible();
	await page.keyboard.press('Control+Space');
	await expect(page.getByRole('listbox', { name: 'Commands' })).toBeVisible();
	await expect(offerOf(page)).toBeHidden();
});

test('The sandbox counts no try, nor offers anything', async ({ page }) => {
	await page.addInitScript(() => {
		localStorage.setItem('stepwise.settings', JSON.stringify({ speed: 'instant', version: 1 }));
	});
	await openSandbox(page);
	await writeCode(page, 'forward(\n');
	for (let run = 0; run < 3; run += 1) await control(page, 'Run').click();
	await expect(offerOf(page)).toHaveCount(0);
	expect(await page.evaluate(() => localStorage.getItem('stepwise.progress'))).toBeNull();
});

test('A level done shows Show hint at once', async ({ page }) => {
	await openLevel(page, { done: true, passed: { 1: PASSING } });
	await placeOf(page).click();
	await expect(showHint(page)).toBeVisible();
});

test('A level without a hint, of Challenges, offers nothing after three tries that fail, and has no Show hint, even once done', async ({
	page
}) => {
	await openLevel(page, { tries: 2 }, true);
	await failTry(page);
	await expect(offerOf(page)).toHaveCount(0);
	const place = page
		.getByRole('heading', { level: 1 })
		.getByRole('button', { name: LAST_LEVEL.title });
	const bubble = page.getByRole('dialog', { name: LAST_LEVEL.title });
	await place.click();
	await expect(bubble).toBeVisible();
	await expect(bubble.getByRole('button', { name: 'Show hint' })).toHaveCount(0);
	// Nor does the manual: it opens at its start, which hints at no way.
	await expect(bubble.getByRole('link', { name: 'Read the manual' })).toHaveAttribute(
		'href',
		/\/manual$/
	);

	await saveProgress(page, { [LAST_LEVEL.name]: { goalSeen: true, done: true, passed: {} } });
	await page.reload();
	await place.click();
	await expect(bubble).toBeVisible();
	await expect(bubble.getByRole('button', { name: 'Show hint' })).toHaveCount(0);
});

test('A level whose hint isn’t earned yet shows no Show hint', async ({ page }) => {
	await openLevel(page, { tries: 9 });
	await placeOf(page).click();
	await expect(bubbleOf(page)).toBeVisible();
	await expect(showHint(page)).toHaveCount(0);
});

test('The keys reach the offer after the place of the level, and × gives them back to the code', async ({
	page
}) => {
	await openLevel(page, { tries: 2 });
	await failTry(page);
	await placeOf(page).focus();
	await page.keyboard.press('Tab');
	await expect(manualWord(page)).toBeFocused();
	await page.keyboard.press('Tab');
	await expect(hintWord(page)).toBeFocused();
	await page.keyboard.press('Tab');
	await expect(offerOf(page).getByRole('button', { name: 'No, thanks' })).toBeFocused();
	await page.keyboard.press('Enter');
	await expect(offerOf(page)).toBeHidden();
	await expect(codeOf(page)).toBeFocused();
});

test('The word hint pressed with the keys opens the goal on Let’s go', async ({ page }) => {
	await openLevel(page, { tries: 2 });
	await failTry(page);
	await hintWord(page).focus();
	// The keys go from the offer to Let’s go, never through the code, which a screen reader would
	// say on the way.
	await codeOf(page).evaluate((code) => {
		code.addEventListener('focus', () => {
			document.body.dataset.codeFocused = '';
		});
	});
	await page.keyboard.press('Enter');
	await expect(bubbleOf(page)).toContainText(HINT);
	await expect(bubbleOf(page).getByRole('button', { name: 'Let’s go' })).toBeFocused();
	await expect(page.locator('body')).not.toHaveAttribute('data-code-focused');
	// A screen reader says the hint with the goal, as it enters the bubble.
	await expect(bubbleOf(page)).toHaveAccessibleDescription(new RegExp(HINT));
});

test('Show hint pressed with the keys gives them to the hint, which a screen reader then reads', async ({
	page
}) => {
	await openLevel(page, { tries: 3, hintOffered: true });
	await placeOf(page).click();
	await showHint(page).focus();
	await page.keyboard.press('Enter');
	const note = bubbleOf(page).getByRole('note', { name: 'Hint' });
	await expect(note).toBeFocused();
	await expect(note).toHaveAccessibleDescription(new RegExp(HINT));
});
