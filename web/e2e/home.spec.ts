// The home screen (see Home screen in specs.md): the path of the levels, a stone for each, which the
// arrows move along where they point, and on the right the level chosen, its goal and its one
// button, and on a level locked the field of a level code. On the levels of the website, the first
// ones most, in their order (`web/levels/chapters.toml`), and on Two sunny squares, whose goal holds
// code.
import { readdirSync, readFileSync } from 'node:fs';
import type { Locator, Page, Response } from '@playwright/test';
import {
	codeOf,
	expect,
	levelsDone,
	robotCellIn,
	saveCode,
	savedLevel,
	saveProgress,
	test
} from './test-support.ts';

/**
 * The stable names of the levels of the website, in the order of their files: neither the sandbox
 * nor the list of the chapters. As many as the path has stones.
 */
const LEVELS = readdirSync(new URL('../levels', import.meta.url))
	.filter((file) => file.endsWith('.toml') && file !== 'sandbox.toml' && file !== 'chapters.toml')
	.map((file) => file.replace(/\.toml$/, ''));

/** The levels of the first three chapters, in their order, by their stable names. */
const FIRST_LEVELS = [
	'first-steps',
	'around-the-corner',
	'mixed-up-lines',
	'a-long-way',
	'step-by-step',
	'bug-hunt',
	'big-waves',
	'small-waves',
	'red-carpet',
	'sunny-square',
	'oops-wrong-row'
];

/** The solution of a level, which the tests of the core play, by its stable name. */
function solution(name: string): string {
	return readFileSync(
		new URL(`../../crates/core/tests/solutions/${name}.txt`, import.meta.url),
		'utf8'
	);
}

/**
 * Opens the home screen, the levels of `done` done, by their stable names, the progress of others
 * as `more` says and their code as `code` says.
 */
async function openHome(
	page: Page,
	done: readonly string[],
	more: Record<string, unknown> = {},
	code: Record<string, string> = {}
): Promise<void> {
	await page.goto('');
	await saveProgress(page, { ...levelsDone(done), ...more });
	await saveCode(page, code);
	await page.goto('levels');
}

/** The stone of a level on the path, by its number. */
function stone(page: Page, number: number): Locator {
	return page.getByRole('radio', { name: new RegExp(`^${String(number)}\\. `) });
}

/** The panel of the level chosen. */
function panel(page: Page): Locator {
	return page.getByRole('complementary');
}

/** The tile of a map in the panel, when the tiles are tabs, by its number. */
function tile(page: Page, map: number): Locator {
	return panel(page).getByRole('tab', { name: `Map ${String(map)}` });
}

/** The scene of the panel: the map of the level chosen. */
function scene(page: Page): Locator {
	return panel(page).getByRole('img', { name: 'The map' });
}

/** The field of a level code, in the panel of a level locked. */
function codeField(page: Page): Locator {
	return panel(page).getByRole('textbox', { name: 'Have a code?' });
}

/** The cell of the robot in the scene of the panel, `x,y`. */
function robotCell(page: Page): Promise<string> {
	return robotCellIn(scene(page));
}

test('The screen opens on the last level open not done, which Play opens', async ({ page }) => {
	await openHome(page, ['first-steps']);
	await expect(stone(page, 2)).toBeChecked();
	await expect(stone(page, 2)).toHaveAccessibleName('2. Around the corner, to play');
	await expect(stone(page, 1)).toHaveAccessibleName('1. First steps, done');
	await expect(stone(page, 3)).toHaveAccessibleName('3. Mixed-up lines, locked');
	await expect(panel(page)).toHaveAccessibleName('2. Around the corner');
	await expect(panel(page).getByText('Chapter I · Hello, robot')).toBeVisible();
	// A screen reader hears the chapter after the level, from its band.
	await expect(stone(page, 2)).toHaveAccessibleDescription('Chapter 1 · Hello, robot');

	await panel(page).getByRole('button', { name: 'Play' }).click();
	await expect(page).toHaveURL(/\/levels\/2$/);
});

test('A click chooses a level; a level locked names the level to finish first', async ({
	page
}) => {
	await openHome(page, ['first-steps']);
	await stone(page, 5).click();
	await expect(stone(page, 5)).toBeChecked();
	await expect(stone(page, 2)).not.toBeChecked();
	await expect(panel(page).getByText('Chapter II · Again and again')).toBeVisible();
	await expect(
		panel(page).getByText('Finish 2. Around the corner to unlock this level.')
	).toBeVisible();
	await expect(panel(page).getByRole('button', { name: 'Locked' })).toBeDisabled();
	await expect(panel(page).getByRole('button', { name: 'Play' })).toHaveCount(0);

	// A level done opens as the level to play.
	await stone(page, 1).click();
	await panel(page).getByRole('button', { name: 'Play' }).click();
	await expect(page).toHaveURL(/\/levels\/1$/);
});

test('The path is one stop of Tab, and the arrows move the robot where they point', async ({
	page
}) => {
	await openHome(page, []);
	// The name, the three links of the header, then the stone chosen alone.
	await page.getByTitle('Title screen').focus();
	for (const name of ['Sandbox', 'Manual', 'Settings']) {
		await page.keyboard.press('Tab');
		await expect(page.locator(':focus')).toHaveAccessibleName(name);
	}
	await page.keyboard.press('Tab');
	await expect(stone(page, 1)).toBeFocused();

	// The first row goes right, 1 to 3; the second comes back, 8 on the left of 4.
	const moves = [
		['ArrowRight', 2],
		['ArrowDown', 8],
		['ArrowUp', 3],
		['ArrowLeft', 2],
		['End', LEVELS.length],
		['Home', 1]
	] as const;
	for (const [key, number] of moves) {
		await page.keyboard.press(key);
		await expect(stone(page, number)).toBeChecked();
		await expect(stone(page, number)).toBeFocused();
	}
	// Nothing above the first row: the robot stays.
	await page.keyboard.press('ArrowUp');
	await expect(stone(page, 1)).toBeFocused();

	await page.keyboard.press('Tab');
	await expect(panel(page).getByRole('button', { name: 'Play' })).toBeFocused();
});

test('A click on a stone reaches it under the title of the stone before it', async ({ page }) => {
	await openHome(page, []);
	// The title of 1 passes over 2, its neighbor: the pointer goes from one to the other at once.
	await stone(page, 1).hover();
	await expect(stone(page, 2)).not.toBeChecked();
	await stone(page, 2).click();
	await expect(stone(page, 2)).toBeChecked();
});

test('Once every level is done, the screen opens on the last one, the path scrolled to it', async ({
	page
}) => {
	await openHome(page, LEVELS);
	await expect(stone(page, LEVELS.length)).toBeChecked();
	await expect(stone(page, LEVELS.length)).toBeInViewport();
	await expect(stone(page, 1)).not.toBeInViewport();
	await expect(panel(page).getByRole('button', { name: 'Play' })).toBeVisible();
});

// The whole screen scrolls, its bar at the right edge of the window, rather than the path alone.
test('The wheel over the panel scrolls the path, the panel staying in place', async ({ page }) => {
	await openHome(page, LEVELS);
	await expect(stone(page, 1)).not.toBeInViewport();
	const before = await panel(page).boundingBox();
	await panel(page).hover();
	await page.mouse.wheel(0, -5000);
	await expect(stone(page, 1)).toBeInViewport();
	expect(await panel(page).boundingBox()).toEqual(before);
});

test('The goal draws its marks, as in the bubble of the goal', async ({ page }) => {
	await openHome(page, ['fizz-buzz']);
	await stone(page, 48).click();
	await expect(panel(page)).toHaveAccessibleName('48. Two sunny squares');
	const goal = panel(page).getByText('Write the function');
	await expect(goal.locator('code')).toHaveText(['square()']);
	await expect(panel(page)).not.toContainText('`');
});

test('The scene shows the start of the level to play, and the drawing of a level done', async ({
	page
}) => {
	await openHome(page, [], {
		'first-steps': { done: true, passed: { 1: solution('first-steps') } }
	});
	await expect(panel(page)).toHaveAccessibleName('2. Around the corner');
	await expect.poll(() => robotCell(page)).toBe('1,3');
	// A level of one map: its tile tells it, and shows nothing else.
	await expect(panel(page).getByRole('tab')).toHaveCount(0);
	await expect(panel(page).getByRole('list', { name: 'The maps' })).toMatchAriaSnapshot(`
		- list "The maps":
		  - listitem: Map 1
	`);

	// The robot that the learner's code brought onto the square.
	await stone(page, 1).click();
	await expect.poll(() => robotCell(page)).toBe('4,1');
	// Its name heard once, with the state that its teal shows.
	await expect(panel(page).getByRole('list', { name: 'The maps' })).toMatchAriaSnapshot(`
		- list "The maps":
		  - listitem: Map 1, passed
	`);
});

test('A tile shows another map of a level done, which Play opens', async ({ page }) => {
	const code = solution('where-is-the-wall');
	await openHome(page, FIRST_LEVELS, {
		'where-is-the-wall': { done: true, passed: { 1: code, 2: code, 3: code } }
	});
	await stone(page, 12).click();
	await expect(tile(page, 1)).toHaveAttribute('aria-selected', 'true');
	await expect(tile(page, 1)).toHaveAccessibleDescription('Passed');
	await expect(panel(page).getByRole('tabpanel')).toBeVisible();
	await expect.poll(() => robotCell(page)).toBe('9,1');

	await tile(page, 3).click();
	await expect(tile(page, 3)).toHaveAttribute('aria-selected', 'true');
	await expect.poll(() => robotCell(page)).toBe('2,1');
	// The tiles are tabs: the arrows show the map beside.
	await page.keyboard.press('ArrowLeft');
	await expect(tile(page, 2)).toBeFocused();
	await expect.poll(() => robotCell(page)).toBe('5,1');

	// Another level shows its own first map.
	await stone(page, 13).click();
	await stone(page, 12).click();
	await expect(tile(page, 1)).toHaveAttribute('aria-selected', 'true');

	await tile(page, 2).click();
	await panel(page).getByRole('button', { name: 'Play' }).click();
	await expect(page).toHaveURL(/\/levels\/12\?map=2$/);
});

test('The level to play shows its first map not passed, a map passed at its start', async ({
	page
}) => {
	const code = 'forward()\n';
	await openHome(
		page,
		FIRST_LEVELS,
		{ 'where-is-the-wall': { done: false, passed: { 1: code } } },
		{ 'where-is-the-wall': code }
	);
	await expect(panel(page)).toHaveAccessibleName('12. Where is the wall?');
	await expect(tile(page, 2)).toHaveAttribute('aria-selected', 'true');
	await expect(tile(page, 1)).toHaveAccessibleDescription('Passed');
	await expect(tile(page, 2)).toHaveAccessibleDescription('');

	// The map passed shows its start, as Play opens it, the code kept.
	await tile(page, 1).click();
	await expect.poll(() => robotCell(page)).toBe('0,1');
	await panel(page).getByRole('button', { name: 'Play' }).click();
	await expect(page).toHaveURL(/\/levels\/12$/);
	await expect(codeOf(page)).toHaveText(code.trim());
});

test('A level locked shows its first map, its tiles choosing nothing', async ({ page }) => {
	await openHome(page, ['first-steps']);
	await stone(page, 4).click();
	await expect(panel(page).getByRole('button', { name: 'Locked' })).toBeDisabled();
	await expect.poll(() => robotCell(page)).toBe('0,1');
	await expect(panel(page).getByRole('tab')).toHaveCount(0);
	await expect(panel(page).getByRole('list', { name: 'The maps' })).toMatchAriaSnapshot(`
		- list "The maps":
		  - listitem: Map 1
	`);
});

/**
 * The motions that play in `within` once the next frame is drawn: the names of its animations,
 * without the mark that Svelte gives them, and the properties of its transitions; those of the
 * pseudo-elements of what it holds included.
 */
async function motionsIn(within: Locator): Promise<string[]> {
	return within.evaluate(async (element) => {
		await new Promise((drawn) => {
			requestAnimationFrame(() => requestAnimationFrame(drawn));
		});
		return document.getAnimations().flatMap((animation) => {
			const target = animation.effect instanceof KeyframeEffect ? animation.effect.target : null;
			if (target === null || !element.contains(target)) return [];
			if (animation instanceof CSSAnimation) {
				return [animation.animationName.replace(/^svelte-\w+-/, '')];
			}
			return animation instanceof CSSTransition ? [animation.transitionProperty] : [];
		});
	});
}

/**
 * Holds each motion of `within` where it starts, so that a slow computer sees it too, until the
 * function given back lets them all go on.
 */
async function holdMotions(within: Locator): Promise<() => Promise<void>> {
	const letGo = await within.evaluateHandle((element) => {
		const motions = (): Animation[] => element.getAnimations({ subtree: true });
		const hold = (): void => {
			for (const motion of motions()) motion.pause();
		};
		element.addEventListener('transitionrun', hold);
		element.addEventListener('animationstart', hold);
		return (): void => {
			element.removeEventListener('transitionrun', hold);
			element.removeEventListener('animationstart', hold);
			for (const motion of motions()) motion.play();
		};
	});
	return () =>
		letGo.evaluate((go) => {
			go();
		});
}

test('The robot slides to the stone chosen, and a level done tosses it to the end', async ({
	page
}) => {
	await openHome(page, FIRST_LEVELS);
	const path = page.getByRole('radiogroup');
	// A level done that the robot doesn't stand on: its ring, never the toss.
	await stone(page, 9).hover();
	await expect(stone(page, 9)).not.toHaveCSS('box-shadow', 'none');
	expect(await motionsIn(path)).not.toContain('tossed');

	const letGo = await holdMotions(path);
	await stone(page, 9).click();
	await expect.poll(() => motionsIn(path)).toEqual(expect.arrayContaining(['translate', 'tossed']));
	// The toss goes on once the pointer has left the stone; the level to play takes the visor of
	// the robot, whose eyes search around.
	await stone(page, 12).hover();
	expect(await motionsIn(path)).toContain('tossed');
	await letGo();
	await expect.poll(() => motionsIn(path)).toContain('search');
	await expect.poll(() => motionsIn(path)).not.toContain('tossed');

	// The keyboard moves the robot, never tosses it: the pointer isn't over the stone.
	await stone(page, 9).focus();
	await holdMotions(path);
	// The time of the page stands still, so that the second arrow comes less than a slide after
	// the first, however slow the computer.
	await page.evaluate(() => {
		const now = performance.now();
		performance.now = () => now;
	});
	await page.keyboard.press('ArrowRight');
	await expect(stone(page, 10)).toBeFocused();
	await expect.poll(() => motionsIn(path)).toContain('translate');
	expect(await motionsIn(path)).not.toContain('tossed');
	// An arrow that comes less than a slide after the one before sends it there at once.
	await page.keyboard.press('ArrowRight');
	await expect(stone(page, 11)).toBeFocused();
	expect(await motionsIn(path)).not.toContain('translate');

	// Space on the stone chosen, a level done: the keyboard never tosses the robot.
	await page.keyboard.press('Space');
	expect(await motionsIn(path)).not.toContain('tossed');
	// The pointer that comes over it does: the toss of the click has ended, and let it go.
	await stone(page, 11).hover();
	await expect.poll(() => motionsIn(path)).toContain('tossed');
});

test('The robot of the scene waits on the level to play, its head rising behind a tile', async ({
	page
}) => {
	await openHome(page, FIRST_LEVELS);
	expect(await motionsIn(scene(page))).toEqual(expect.arrayContaining(['look', 'blink']));

	const tiles = panel(page).getByRole('tablist');
	await tile(page, 2).hover();
	expect(await motionsIn(tiles)).toContain('search');
	// Never behind the tile shown, where a click does nothing.
	await tile(page, 1).hover();
	expect(await motionsIn(tiles)).not.toContain('search');
	expect(
		await tile(page, 1).evaluate((element) => getComputedStyle(element, '::before').opacity)
	).toBe('0');

	// A level done shows its drawing, still.
	await stone(page, 11).click();
	expect(await motionsIn(scene(page))).toEqual([]);
});

test('Nothing moves on the home screen for a learner who asked for less motion', async ({
	page
}) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await openHome(page, FIRST_LEVELS);
	expect(await motionsIn(scene(page))).toEqual([]);
	await tile(page, 2).hover();
	expect(await motionsIn(panel(page))).toEqual([]);
	// The head is there at once, still.
	expect(
		await tile(page, 2).evaluate((element) => getComputedStyle(element, '::before').opacity)
	).toBe('1');

	const path = page.getByRole('radiogroup');
	await stone(page, 12).hover();
	expect(await motionsIn(path)).toEqual([]);
	await stone(page, 9).click();
	expect(await motionsIn(path)).toEqual([]);

	// **Unlock** is amber without its pop, and no robot crosses it.
	await stone(page, 14).click();
	await codeField(page).fill('lucky frog');
	const unlock = panel(page).getByRole('button', { name: 'Unlock' });
	await unlock.hover();
	await page.mouse.move(0, 0);
	await unlock.hover();
	expect(await motionsIn(panel(page))).toEqual([]);
	await unlock.click();
	expect(await motionsIn(path)).toEqual([]);
});

// The codes of the first levels, as `docs/teachers-guide.md` lists them.
test('The code of a level opens it and every level before it, whatever its case', async ({
	page
}) => {
	await openHome(page, []);
	await stone(page, 4).click();
	await expect(codeField(page)).toHaveAccessibleDescription(
		'A code unlocks its level and every level before it.'
	);

	// **Unlock** is gray while there is nothing to try, and amber from the first letter (Day Desk).
	const unlock = panel(page).getByRole('button', { name: 'Unlock' });
	const gray = 'rgb(227, 231, 236)';
	const amber = 'rgb(255, 179, 0)';
	await expect(unlock).toHaveCSS('background-color', gray);
	await codeField(page).fill(' ');
	await expect(unlock).toHaveCSS('background-color', gray);
	await codeField(page).fill('b');
	await expect(unlock).toHaveCSS('background-color', amber);

	// A code that opens no level shows only on Enter, and goes as soon as the learner types again.
	await codeField(page).fill('blue owl');
	await expect(codeField(page)).toHaveAccessibleDescription(
		'A code unlocks its level and every level before it.'
	);
	await codeField(page).press('Enter');
	await expect(codeField(page)).toHaveAccessibleDescription(
		'No level has this code. Check its two words.'
	);
	await expect(codeField(page)).toHaveAttribute('aria-invalid', 'true');
	await expect(unlock).toHaveCSS('background-color', gray);
	await codeField(page).fill('lucky frog');
	await expect(codeField(page)).toHaveAttribute('aria-invalid', 'false');
	await expect(unlock).toHaveCSS('background-color', amber);
	await expect(codeField(page)).toHaveAccessibleDescription(
		'Right code: it unlocks 4. A long way.'
	);
	await expect(stone(page, 4)).toHaveAccessibleName('4. A long way, locked');

	// Enter opens it: the field goes, **Play** takes its place and the keyboard.
	await codeField(page).press('Enter');
	const play = panel(page).getByRole('button', { name: 'Play' });
	await expect(play).toBeFocused();
	await expect(codeField(page)).toHaveCount(0);
	await expect(stone(page, 4)).toHaveAccessibleName('4. A long way, to play');
	await expect(stone(page, 2)).toHaveAccessibleName('2. Around the corner, to play');
	await expect(stone(page, 5)).toHaveAccessibleName('5. Step by step, locked');
	expect(await savedLevel(page, 'a-long-way')).toMatchObject({ done: false, openedByCode: true });
	await expect(page.getByText(`0 of ${String(LEVELS.length)} levels done`)).toBeVisible();

	// The screen opens on it again, rather than on the first level, which no one has done.
	await page.reload();
	await expect(stone(page, 4)).toBeChecked();
	await expect(stone(page, 4)).toHaveAccessibleName('4. A long way, to play');

	// Enter held on the field opens the level alone: **Play**, which takes the keyboard, plays once
	// Enter is let go after a press of its own.
	await stone(page, 5).click();
	await codeField(page).fill('calm kite');
	await page.keyboard.down('Enter');
	await page.keyboard.down('Enter');
	await page.keyboard.up('Enter');
	await expect(panel(page).getByRole('button', { name: 'Play' })).toBeFocused();
	await expect(stone(page, 5)).toHaveAccessibleName('5. Step by step, to play');
	await expect(page).toHaveURL(/\/levels$/);

	await stone(page, 4).click();
	await panel(page).getByRole('button', { name: 'Play' }).press('Enter');
	await expect(page).toHaveURL(/\/levels\/4$/);
	await expect(codeOf(page)).toBeVisible();
});

test('The code of another level chooses that level, the robot sliding there', async ({ page }) => {
	await openHome(page, []);
	const path = page.getByRole('radiogroup');
	await stone(page, 5).click();
	await codeField(page).fill('Sleepy-Cat');
	await expect(codeField(page)).toHaveAccessibleDescription(
		'Right code: it unlocks 3. Mixed-up lines.'
	);
	// Its stone in sight, the screen doesn't scroll, and the robot slides there. Clicked by its
	// place: to reach a button of the panel, which stays in place, Playwright would scroll the
	// screen first, as no pointer does.
	const before = await stone(page, 3).boundingBox();
	const unlock = await panel(page).getByRole('button', { name: 'Unlock' }).boundingBox();
	if (before === null || unlock === null) throw new Error('the stone or Unlock isn’t drawn');
	const letGo = await holdMotions(path);
	await page.mouse.click(unlock.x + 10, unlock.y + 10);
	await expect(stone(page, 3)).toBeChecked();
	await expect.poll(() => motionsIn(path)).toContain('translate');
	await letGo();
	expect(await stone(page, 3).boundingBox()).toEqual(before);
	await expect(panel(page)).toHaveAccessibleName('3. Mixed-up lines');
	await expect(panel(page).getByRole('button', { name: 'Play' })).toBeFocused();
	await expect(stone(page, 5)).toHaveAccessibleName('5. Step by step, locked');

	// The code of a level open already is right too, and leads there.
	await stone(page, 5).click();
	await expect(codeField(page)).toHaveValue('');
	await codeField(page).fill('BRAVELION');
	await expect(codeField(page)).toHaveAccessibleDescription(
		'Right code: 2. Around the corner is open already.'
	);
	await codeField(page).press('Enter');
	await expect(stone(page, 2)).toBeChecked();
	expect(await savedLevel(page, 'around-the-corner')).toBeUndefined();
});

// Sliding while the screen scrolls, the robot would first run away from its stone.
test('The code of a level far on the path brings its stone into sight, the robot there at once', async ({
	page
}) => {
	await openHome(page, []);
	const path = page.getByRole('radiogroup');
	await stone(page, 60).click();
	await codeField(page).fill('sleepy cat');
	await codeField(page).press('Enter');
	await expect(stone(page, 3)).toBeChecked();
	expect(await motionsIn(path)).not.toContain('translate');
	await expect(stone(page, 3)).toBeInViewport();
	await expect(stone(page, 60)).not.toBeInViewport();
});

/**
 * How many scripts that the page at `address` loads hold the code editor, once `ready` shows. A
 * script that comes after is not read: its text would still be read as the test ends and closes
 * the page, which fails it.
 */
async function editorScripts(page: Page, address: string, ready: Locator): Promise<number> {
	const scripts: Promise<string>[] = [];
	const read = (response: Response) => {
		if (new URL(response.url()).pathname.endsWith('.js')) scripts.push(response.text());
	};
	page.on('response', read);
	await page.goto(address);
	await expect(ready).toBeVisible();
	page.off('response', read);
	const loaded = await Promise.all(scripts);
	return loaded.filter((script) => script.includes('cm-content')).length;
}

// The home screen reads the keys of the commands of a level, which hold the names of the edits:
// those live apart from the editor (`editor/edit-names.ts`), so that it doesn't load CodeMirror.
test('The home screen loads nothing of the code editor', async ({ page }) => {
	expect(await editorScripts(page, 'levels', page.getByRole('radiogroup'))).toBe(0);
});

// Without it, the test above could pass for nothing: the editor holds what it looks for.
test('A level loads the code editor, which the home screen leaves out', async ({ page }) => {
	expect(await editorScripts(page, 'levels/1', codeOf(page))).toBeGreaterThan(0);
});
