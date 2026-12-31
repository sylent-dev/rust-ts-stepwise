// What the tests in a real browser share: the test itself, which fails when the page says that
// something went wrong, and the level screen as the learner finds it, read by the roles and the
// names that a screen reader reads. Where the screen gives none (the lines of the editor and its
// underlines, the status bar, among three places of the page that are `status`), this file alone
// knows the classes and the markup that the tests read.
import { readdirSync, readFileSync } from 'node:fs';
import { test as base, type Download, expect, type Locator, type Page } from '@playwright/test';

/**
 * The last level of the website, which moves as the levels are written: its number, which is the
 * count of the levels, its stable name, its title, and the stable name of the level before it, which
 * opens it once done. A level of Challenges, which have no hint.
 */
export const LAST_LEVEL = {
	number: 70,
	name: 'escape-the-maze',
	title: 'Escape the maze',
	levelBefore: 'christmas-tree'
};

/**
 * The stable names of the levels of the website, in the order of their files: neither the sandbox
 * nor the list of the chapters. As many as the path has stones.
 */
export const LEVELS = readdirSync(new URL('../levels', import.meta.url))
	.filter((file) => file.endsWith('.toml') && file !== 'sandbox.toml' && file !== 'chapters.toml')
	.map((file) => file.replace(/\.toml$/, ''));

/** The solution of a level, which the tests of the core play, by its stable name. */
export function solution(name: string): string {
	return readFileSync(
		new URL(`../../crates/core/tests/solutions/${name}.txt`, import.meta.url),
		'utf8'
	);
}

/** Something for each browser of the tests (playwright.config.ts). */
type PerBrowser<Value> = Record<'chromium' | 'firefox' | 'webkit', Value>;

/**
 * What a browser writes by itself about a page that has nothing wrong. Firefox, when a page places
 * something as a block scrolls, as the editor does; WebKit, and Firefox on a slow computer, for a
 * font asked for by the page itself (app.html) when the text that shows it comes late, though it
 * uses that very file. Chromium says so of a font asked for twice, which is a fault. Firefox again,
 * each time a page compresses bytes with what it gives for it (`CompressionStream`), as the licence
 * does, however few they are.
 */
const HARMLESS = {
	chromium: [],
	firefox: [
		/a scroll-linked positioning effect/,
		/preloaded with link preload/,
		/The execution of microtasks on this page was reordered/
	],
	webkit: [/preloaded using link preload/]
} satisfies PerBrowser<RegExp[]>;

/**
 * What a page writes of a file that the browser gives up as the page is left, an error that no
 * learner sees: a script, a style, the core, a drawing of the title screen. Firefox gives no text
 * to an error that the page writes: alone, as SvelteKit writes one, nothing says which it is; after
 * the words of the application, only those of the core and of the title screen are left out.
 */
const GIVEN_UP = {
	chromium: [],
	firefox: [
		/Loading failed for the module/,
		/^error loading dynamically imported module/,
		/^(?:JSHandle@object|Error)$/,
		/^core: the WebAssembly module could not load (?:JSHandle@object|Error)$/,
		/^title: the scene could not play (?:JSHandle@object|Error)$/
	],
	webkit: [
		/Load failed$/,
		/Importing a module script (?:failed|is canceled)/,
		/Unable to preload CSS/,
		/EncodingError: Loading (?:error|was canceled)/
	]
} satisfies PerBrowser<RegExp[]>;

/**
 * How long before a page says that it is left its files may be given up, in milliseconds: Firefox
 * does so a few milliseconds before, more on a slow computer.
 */
const JUST_BEFORE = 500;

/**
 * The test of Playwright, which fails when the page throws, or writes an error or a warning: a
 * message missing from the Fluent files, an effect that throws, the core that can't load. While a
 * page is left, from just before until the next one has loaded, the files given up are left out, and
 * nothing else.
 */
export const test = base.extend<{ quietPage: undefined }>({
	quietPage: [
		async ({ page, browserName }, use) => {
			let heard: { text: string; givenUp: boolean; time: number }[] = [];
			let leaving = false;
			page.on('request', (request) => {
				if (!request.isNavigationRequest() || request.frame() !== page.mainFrame()) return;
				leaving = true;
				const since = Date.now() - JUST_BEFORE;
				heard = heard.filter(({ givenUp, time }) => !givenUp || time < since);
			});
			// The next page is there for sure once it has loaded. Its new address says so too early:
			// the page left may still write its own, as SvelteKit does.
			page.on('load', () => {
				leaving = false;
			});
			/** Hears what a page threw or wrote, and the file `url` that it names apart, if any. */
			const hear = (said: string, url = ''): void => {
				const isOne = (notice: RegExp): boolean => notice.test(said);
				const givenUp = GIVEN_UP[browserName].some(isOne);
				if (HARMLESS[browserName].some(isOne) || (givenUp && leaving)) return;
				heard.push({ text: url ? `${said} (${url})` : said, givenUp, time: Date.now() });
			};
			page.on('pageerror', (error) => {
				hear(error.message);
			});
			page.on('console', (message) => {
				if (message.type() !== 'error' && message.type() !== 'warning') return;
				hear(message.text(), message.location().url);
			});
			await use(undefined);
			expect(
				heard.map(({ text }) => text),
				'What the page threw, or wrote as an error or a warning'
			).toEqual([]);
		},
		{ auto: true }
	]
});

export { expect };

/**
 * Opens the sandbox in a browser that has never seen Stepwise (each test has a context of its
 * own), once its code can be typed: the sandbox, rather than a level, since its code and its map
 * don't change with the levels of the game.
 */
export async function openSandbox(page: Page): Promise<void> {
	await page.goto('sandbox');
	await expect(codeOf(page)).toBeVisible();
}

/**
 * Saves the progress of the levels as `levels` says, by their stable names, as the browser keeps
 * it, in place of the one it holds: the page reads it as it opens, or a tab open on the website
 * as it saves it. The one place of the tests that writes its shape.
 */
export async function saveProgress(page: Page, levels: Record<string, unknown>): Promise<void> {
	await page.evaluate((saved) => {
		localStorage.setItem('stepwise.progress', JSON.stringify({ levels: saved, version: 1 }));
	}, levels);
}

/**
 * Saves the code of the levels as `texts` says, by their stable names, without breakpoints, as the
 * browser keeps it, in place of the one it holds: each level opens on its text.
 */
export async function saveCode(page: Page, texts: Record<string, string>): Promise<void> {
	await page.evaluate((saved) => {
		const levels = Object.fromEntries(
			Object.entries(saved).map(([name, text]) => [name, { text }])
		);
		localStorage.setItem('stepwise.code', JSON.stringify({ levels, version: 1 }));
	}, texts);
}

/** The progress of the levels of `names` done, by their stable names, no map passed. */
export function levelsDone(names: readonly string[]): Record<string, unknown> {
	return Object.fromEntries(names.map((name) => [name, { done: true, passed: {} }]));
}

/**
 * Opens the level numbered `number` by its address, followed by `search` (`?map=2`), once its code
 * can be typed, the progress of the levels as `levels` says, by their stable names; at the speed
 * **Instant**, so that a program ends at once, unless `instant` is false. The progress is saved in
 * a browser that has none yet, so that a second tab keeps what the page has saved since, unless
 * `replace` asks to write it over the one that the browser holds.
 */
export async function openLevelWith(
	page: Page,
	number: number,
	levels: Record<string, unknown>,
	{
		instant = true,
		search = '',
		replace = false
	}: { instant?: boolean; search?: string; replace?: boolean } = {}
): Promise<void> {
	if (instant) {
		await page.addInitScript(() => {
			localStorage.setItem('stepwise.settings', JSON.stringify({ speed: 'instant', version: 1 }));
		});
	}
	await page.goto('');
	const saved = await page.evaluate(() => localStorage.getItem('stepwise.progress') !== null);
	if (replace || !saved) await saveProgress(page, levels);
	await page.goto(`levels/${String(number)}${search}`);
	await expect(codeOf(page)).toBeVisible();
}

/** The progress of a level as the browser keeps it, by its stable name; nothing without one. */
export async function savedLevel(page: Page, name: string): Promise<unknown> {
	return page.evaluate((level) => {
		const saved: unknown = JSON.parse(localStorage.getItem('stepwise.progress') ?? 'null');
		if (typeof saved !== 'object' || saved === null || !('levels' in saved)) return undefined;
		const { levels } = saved;
		if (typeof levels !== 'object' || levels === null) return undefined;
		const found: unknown = Object.entries(levels).find(([named]) => named === level)?.[1];
		return found;
	}, name);
}

/** Waits for the file that `act` downloads. */
export async function downloadFrom(page: Page, act: () => Promise<void>): Promise<Download> {
	const [download] = await Promise.all([page.waitForEvent('download'), act()]);
	return download;
}

/** The code editor. */
export function codeOf(page: Page): Locator {
	return page.getByRole('textbox', { name: 'Your code' });
}

/**
 * Writes over the whole code, as a text pasted, whether the editor takes it or not: it indents
 * nothing by itself. The code, the one of the page in English unless `code` gives it, is selected
 * with the keys, as a learner does: `fill` selects it and writes at once, before Firefox has told
 * the editor what is selected, and the code before stays at times.
 */
export async function writeOver(page: Page, text: string, code = codeOf(page)): Promise<void> {
	await code.focus();
	// The keys of the computer that the page believes it is on: a test may say one of Apple.
	const apple = await page.evaluate(() => navigator.platform.startsWith('Mac'));
	await page.keyboard.press(apple ? 'Meta+A' : 'Control+A');
	if (text === '') await page.keyboard.press('Delete');
	else await page.keyboard.insertText(text);
}

/**
 * Replaces the whole code, as `writeOver`, and waits until the lines that the editor draws are
 * those of the text, up to its last one, where the cursor is.
 */
export async function writeCode(page: Page, text: string, code = codeOf(page)): Promise<void> {
	await writeOver(page, text, code);
	const lines = text.split('\n').length;
	await expect(page.locator('.cm-lineNumbers .cm-gutterElement').last()).toHaveText(String(lines));
	await expect
		.poll(async () => {
			const drawn = await codeText(page);
			// An editor still empty is the end of any text.
			return drawn !== '' && text.endsWith(drawn) ? text : drawn;
		})
		.toBe(text);
}

/** A line of the code, from 1, among the lines that the editor draws, as `codeText` reads them. */
export function lineOf(page: Page, number: number): Locator {
	return page.locator('.cm-line').nth(number - 1);
}

/**
 * The code as the editor shows it, its lines joined: the lines that it draws, which are all of
 * them for a code that fits in the editor.
 */
export async function codeText(page: Page): Promise<string> {
	return (await page.locator('.cm-line').allTextContents()).join('\n');
}

/** Waits until the editor shows this code. */
export async function expectCode(page: Page, text: string): Promise<void> {
	await expect.poll(() => codeText(page)).toBe(text);
}

/** A control of the program in the corner of the code, by what it does now. */
export function control(page: Page, name: 'Run' | 'Pause' | 'Resume' | 'Step' | 'Reset'): Locator {
	return page.getByRole('button', { name, exact: true });
}

/** The status bar under the code. */
function statusBar(page: Page): Locator {
	return page.locator('.status-bar');
}

/** The state of the program in the status bar (`Ready`, `Paused at line 2 · Reset to edit`…). */
export function stateOf(page: Page): Locator {
	return statusBar(page).getByRole('status');
}

/**
 * The box of the state in the status bar, which the bar shrinks when it lacks room, and whose tip
 * holds the whole state once it is cut.
 */
export function stateBoxOf(page: Page): Locator {
	return statusBar(page).locator('.state');
}

/** The line where the program is paused, as the status bar says it. */
export async function pausedLine(page: Page): Promise<number> {
	const text = (await stateOf(page).textContent()) ?? '';
	const line = /^Paused at line (\d+) · Reset to edit$/.exec(text)?.[1];
	if (line === undefined) throw new Error(`The status bar says no paused line: "${text}".`);
	return Number(line);
}

/** The number of steps run, as the status bar counts them. */
export async function stepsRun(page: Page): Promise<number> {
	const text =
		(await statusBar(page)
			.getByText(/^\d+ steps?$/)
			.textContent()) ?? '';
	const steps = /^(\d+) steps?$/.exec(text)?.[1];
	if (steps === undefined) throw new Error(`The status bar counts no steps: "${text}".`);
	return Number(steps);
}

/** The place of the cursor in the status bar (`Ln 3, Col 1`). */
export function cursorOf(page: Page): Locator {
	return statusBar(page).getByText(/^Ln \d+, Col \d+$/);
}

/**
 * Waits until the status bar shows no flash, the amber that fades under the state included,
 * within `timeout` when given.
 */
export async function expectNoFlash(page: Page, timeout?: number): Promise<void> {
	await expect(statusBar(page)).not.toHaveClass(/flashing/, { timeout });
}

/**
 * Clicks the margin of a line, left of its number, where a click sets or removes a breakpoint;
 * or `below` pixels under the middle of the line.
 */
export async function clickMargin(page: Page, number: number, below = 0): Promise<void> {
	const line = await lineOf(page, number).boundingBox();
	const margin = await page.locator('.margin-marks').boundingBox();
	if (!line || !margin) throw new Error('The margin of the code, or its line, isn’t drawn.');
	await page.mouse.click(margin.x + margin.width / 2, line.y + line.height / 2 + below);
}

/** The padlocks of the locked lines of a starting code, in their column after the numbers. */
export function padlocks(page: Page): Locator {
	return page.locator('.padlocks .padlock');
}

/** The padlocks lit, by a click on their line or a change refused. */
export function litPadlocks(page: Page): Locator {
	return page.locator('.padlocks .padlock.lit');
}

/**
 * Starts to write down what the editor says to a screen reader, in its live region, as each text
 * comes: the editor takes a text away by itself after 200 ms, before a slow computer has read it.
 * Gives what was written down since.
 */
export async function followEditorSays(page: Page): Promise<() => Promise<string[]>> {
	const record = await page.evaluateHandle(() => {
		const said: string[] = [];
		const region = document.querySelector('.cm-announced');
		if (!region) throw new Error('No code editor on the page.');
		new MutationObserver((changes) => {
			// Each text comes in a block of its own; what the editor leaves in its place has none.
			for (const node of changes.flatMap(({ addedNodes }) => [...addedNodes])) {
				if (node instanceof HTMLElement) said.push(node.textContent);
			}
		}).observe(region, { childList: true });
		return said;
	});
	return () => record.jsonValue();
}

/** The number of a line in the margin, from 1. */
export function lineNumberOf(page: Page, number: number): Locator {
	return page.locator('.cm-lineNumbers .cm-gutterElement', {
		hasText: new RegExp(`^${String(number)}$`)
	});
}

/** The dots of the breakpoints in the margin. */
export function breakpointDots(page: Page): Locator {
	return page.locator('.breakpoint-dot');
}

/** The lines of the breakpoints saved with the code of the sandbox, as the browser keeps them. */
export async function savedBreakpoints(page: Page): Promise<unknown> {
	return page.evaluate(() => {
		const saved: unknown = JSON.parse(localStorage.getItem('stepwise.code') ?? 'null');
		if (typeof saved !== 'object' || saved === null || !('levels' in saved)) return undefined;
		const { levels } = saved;
		if (typeof levels !== 'object' || levels === null || !('sandbox' in levels)) return undefined;
		const { sandbox } = levels;
		if (typeof sandbox !== 'object' || sandbox === null || !('breakpoints' in sandbox)) {
			return undefined;
		}
		return sandbox.breakpoints;
	});
}

/** The line of the next step, lit in the editor. */
export function litLine(page: Page): Locator {
	return page.locator('.cm-line.run-next');
}

/**
 * Starts to write down each line lit in the editor as it changes, as `<number> <text>`: the
 * number that the margin lights, and the text of the line lit in the code. A line stays lit for
 * half a second at the normal speed, shorter than the waits of `expect`. Gives what was written
 * down since.
 */
export async function followLitLines(page: Page): Promise<() => Promise<string[]>> {
	const record = await page.evaluateHandle(() => {
		const lit: string[] = [];
		const editor = document.querySelector('.cm-editor');
		if (!editor) throw new Error('No code editor on the page.');
		new MutationObserver(() => {
			const number = editor.querySelector('.cm-lineNumbers .run-next')?.textContent;
			const text = editor.querySelector('.cm-line.run-next')?.textContent;
			if (number === undefined || text === undefined) return;
			const line = `${number} ${text}`;
			if (lit.at(-1) !== line) lit.push(line);
		}).observe(editor, { subtree: true, childList: true, attributes: true, characterData: true });
		return lit;
	});
	return () => record.jsonValue();
}

/**
 * Stops the clock of the page, open already, so that what it plays moves only by
 * `page.clock.runFor`, each frame in its turn: a slow computer, which gives a frame late, may
 * show a line of the program for no frame at all.
 */
export async function holdClock(page: Page): Promise<void> {
	await page.clock.install();
	await page.clock.pauseAt(await page.evaluate(() => Date.now() + 1000));
}

/**
 * A panel under the map, by its name: the panel of its tab in a window narrower than 1,600 pixels,
 * as the one of the tests; a region under its title from there.
 */
export function panelOf(page: Page, name: 'Console' | 'Variables'): Locator {
	return page.getByRole('tabpanel', { name }).or(page.getByRole('region', { name }));
}

/** The tab of a panel under the map. */
export function panelTab(page: Page, name: 'Console' | 'Variables'): Locator {
	return page.getByRole('tab', { name });
}

/** The dot of the state at an error, which only the tab of the variables shows. */
export function variablesDot(page: Page): Locator {
	return page.locator('.has-dot');
}

/**
 * The variables that the panel shows, each as `<name>=<value>`, the ones that the last step
 * changed after a `*`: read once, so read it again with `expect.poll`.
 */
export async function shownVariables(page: Page): Promise<string[]> {
	return panelOf(page, 'Variables')
		.locator('dl > div')
		.evaluateAll((rows) =>
			rows.map((row) => {
				const name = row.querySelector('dt')?.textContent ?? '';
				const value = row.querySelector('dd')?.textContent ?? '';
				return `${row.classList.contains('is-changed') ? '*' : ''}${name}=${value}`;
			})
		);
}

/** The calls in progress that the panel lists, each a button by its function and its line. */
export function callOf(page: Page, name: string): Locator {
	return panelOf(page, 'Variables').getByRole('button', { name, exact: true });
}

/** The words that the checks underline as an error. */
export function errorUnderlines(page: Page): Locator {
	return page.locator('.underline-error');
}

/** What the underlines under the pointer say. */
export function underlineTip(page: Page): Locator {
	return page.locator('.underline-tip');
}

/** The name of a menu in the bar of the header, which opens it. */
export function menuName(page: Page, name: string): Locator {
	return page.getByRole('menubar').getByRole('menuitem', { name, exact: true });
}

/** The drawer of the manual on the level screen, by its name. */
export function drawerOf(page: Page): Locator {
	return page.getByRole('complementary', { name: 'Manual', exact: true });
}

/** The block of the text of the drawer, which scrolls, named by its place in the manual. */
export function drawerTextOf(page: Page): Locator {
	return drawerOf(page).getByRole('region');
}

/**
 * The place in the manual where the text of the drawer starts, at its top: hidden over a whole
 * section, whose title says it.
 */
export function drawerPlaceOf(page: Page): Locator {
	return drawerTextOf(page).locator('.laid-out > .place');
}

/** The field of the search of the drawer. */
export function drawerSearchOf(page: Page): Locator {
	return drawerOf(page).getByRole('combobox', { name: 'Search the manual' });
}

/** The keys that a row of the panel of the shortcuts gives for what it names. */
export function shortcutKeys(panel: Locator, name: string): Locator {
	return panel
		.locator('dl > div')
		.filter({ has: panel.page().getByRole('term').filter({ hasText: name }) })
		.getByRole('definition');
}

/**
 * The presses of a key that a learner leans on: a first one, then three more, which Playwright
 * sends with `repeat` set, as the browser sends those of a key held down; the key stays down.
 */
export async function leanOn(page: Page, key: string): Promise<void> {
	for (let press = 0; press < 4; press += 1) await page.keyboard.down(key);
}

/** A key that a learner leans on, then lets go. */
export async function holdKey(page: Page, key: string): Promise<void> {
	await leanOn(page, key);
	await page.keyboard.up(key);
}

/**
 * The keys of each command of the column **New**, each on its cap, as a screen reader reads them,
 * an arrow by its character: `[['Alt', '↑'], ['Alt', '↓']]`.
 */
export async function keyCaps(text: Locator): Promise<string[][]> {
	return text
		.locator('kbd.caps')
		.evaluateAll((shortcuts) =>
			shortcuts.map((shortcut) =>
				[...shortcut.children]
					.filter((key) => !key.classList.contains('plus'))
					.map((key) => key.getAttribute('aria-label') ?? key.textContent)
			)
		);
}

/**
 * The title screen, which says where its scene stands: `waiting` for the fonts, `playing`,
 * `arriving` once the head is there, or `played`, the screen at rest.
 */
export function titleScreen(page: Page): Locator {
	return page.locator('main[data-scene]');
}

/** The robot of the scene of the title screen, in the page only while the scene plays. */
export function sceneRobot(page: Page): Locator {
	return titleScreen(page).locator('img.robot');
}

/** Hides the tab of the page, or shows it, as the browser says when another tab comes in front. */
export async function hideTab(page: Page, hidden: boolean): Promise<void> {
	await page.evaluate((hidden) => {
		Object.defineProperty(document, 'hidden', { configurable: true, get: () => hidden });
		Object.defineProperty(document, 'visibilityState', {
			configurable: true,
			get: () => (hidden ? 'hidden' : 'visible')
		});
		document.dispatchEvent(new Event('visibilitychange'));
	}, hidden);
}

/** The signature of the title screen: the wordmark of Sylent, at its bottom. */
export function signature(page: Page): Locator {
	return page.getByRole('button', { name: 'Sylent' });
}

/** The version, in the corner of the title screen: `Version 0.1.0`. */
export function titleVersion(page: Page): Locator {
	return page.getByText(/^Version \d+\.\d+\.\d+$/);
}

/**
 * Whether the title screen is at rest, as the learner sees it once its scene has ended: the name
 * whole, the head of the logo, Play, the signature and the version there, the robot gone.
 */
export async function expectTitleAtRest(page: Page): Promise<void> {
	const title = page.getByRole('heading', { level: 1 });
	await expect(title.locator('span span')).toHaveCSS('clip-path', 'none');
	await expect(title.locator('img')).toHaveCSS('opacity', '1');
	await expect(page.getByRole('button', { name: /^(Play|Continue)$/u })).toHaveCSS('opacity', '1');
	await expect(signature(page).locator('..')).toHaveCSS('opacity', '1');
	await expect(titleVersion(page)).toHaveCSS('opacity', '1');
	await expect(sceneRobot(page)).toHaveCount(0);
}

/** The head of the logo at the top of the success panel, which the robot turns into. */
export function successHead(panel: Locator): Locator {
	return panel.locator('.head');
}

/**
 * The cell of the robot on the map in `scope`, `x,y`, read from the move of its group: 64 units a
 * cell. The scene of a level on the home screen, an example of the manual.
 */
export async function robotCellIn(scope: Locator): Promise<string> {
	const robot = scope.locator('g[transform*="rotate("]');
	const transform = (await robot.first().getAttribute('transform')) ?? '';
	const [, x = '', y = ''] = /translate\(([-\d.]+) ([-\d.]+)\)/.exec(transform) ?? [];
	return `${String(Number(x) / 64)},${String(Number(y) / 64)}`;
}
