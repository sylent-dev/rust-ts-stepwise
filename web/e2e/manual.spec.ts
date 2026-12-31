// The page of the manual (see Manual in specs.md): the way back, which closes the tab that a level
// opened and names that level as the tab shows it now, or leads to the home screen in the same tab;
// the address of a section and of its anchors; the part in view, marked while the text scrolls;
// the search, its results under their places, its keys, and the places it opens;
// the examples, whose lines are never cut, never reach their map and are never covered by their
// button, and which play on their maps, one at a time; the examples with an error, which show it;
// the table of the families of Errors, which leads to each common error; the drawings of the
// elements of The map, above their names; the text up to the right edge of the window, its column
// narrow enough to read; the robot on its right, which shows only where its longest sentence fits,
// never under the large screen; the column of the sections, whole, or following the part marked in
// a window too low for it; the manual from 800 × 480 pixels, where the other screens show their
// message, the name of an entry above it and the map of an example under its code in a narrow one.
import { readdirSync } from 'node:fs';
import type { Locator, Page } from '@playwright/test';
import {
	codeOf,
	expect,
	holdClock,
	levelsDone,
	openLevelWith,
	robotCellIn,
	test
} from './test-support.ts';

/**
 * The sections of the manual, by the names of their files, read from the disk, as `manual.ts`
 * lists them only through Vite. A test of the interface holds that each file is a section.
 */
const SECTIONS = readdirSync(new URL('../manual/en', import.meta.url))
	.filter((file) => file.endsWith('.md'))
	.map((file) => file.replace(/\.md$/, ''));

/** The column of the sections, on the left. */
function sections(page: Page) {
	return page.getByRole('navigation', { name: 'Sections of the manual' });
}

/** The way back, at the bottom of the column of the sections. */
function wayBack(page: Page) {
	return sections(page).locator('.back');
}

/** The name at the top of the column, as a link to the home screen, when it leads somewhere. */
function nameLink(page: Page) {
	return sections(page).getByRole('link', { name: 'Stepwise', exact: true });
}

/**
 * Clicks `button`, which closes the tab of `page`, and waits until it has closed. The tab may close
 * before the click has returned, which then throws that the page is closed: no failure, the tab
 * having closed as asked; any other error fails the test.
 */
async function clickToClose(page: Page, button: Locator) {
	const closed = page.waitForEvent('close');
	await button.click().catch((error: unknown) => {
		if (!page.isClosed()) throw error;
	});
	await closed;
}

/**
 * Waits until the text has scrolled, smoothly, to the place of `anchor`, or to its top without one:
 * the place under the top of the text, or the text as low as it goes. Neither its `scrollend` nor a
 * rest says so: on a slow computer, WebKit sends that event on the way, and starts late.
 */
async function expectScrolledTo(page: Page, anchor: string) {
	const left = () =>
		page.getByRole('main').evaluate((text, id) => {
			if (id === '') return text.scrollTop;
			const place = document.getElementById(id);
			if (!place) throw new Error(`The text has no place named "${id}".`);
			const margin = parseFloat(getComputedStyle(place).scrollMarginTop);
			const top = place.getBoundingClientRect().top - text.getBoundingClientRect().top - margin;
			const most = text.scrollHeight - text.clientHeight - text.scrollTop;
			return Math.abs(Math.min(top, most));
		}, anchor);
	// A pixel, since a scroll goes by whole ones.
	await expect.poll(left).toBeLessThanOrEqual(1);
}

/**
 * The width of the text under which the name of an entry goes above it, and a wide code puts its
 * map under it: that of a container query of the manual, which a test holds.
 */
const NAMES_ABOVE_UNDER = 840;

/**
 * The width of the text under which its margins narrow, and a code a little wide, over 32
 * characters, puts its map under it, as `NAMES_ABOVE_UNDER`.
 */
const NARROW_MARGINS_UNDER = 640;

/**
 * The width of the text under which its margins are the narrowest, and every code puts its map
 * under it, as `NAMES_ABOVE_UNDER`.
 */
const MAPS_UNDER_UNDER = 568;

/** The widths of the text where its layout changes. */
const TEXT_EDGES = [NAMES_ABOVE_UNDER, NARROW_MARGINS_UNDER, MAPS_UNDER_UNDER];

/** The width of the text, beside its scroll bar. */
async function textWidth(page: Page) {
	return page.getByRole('main').evaluate((block) => block.clientWidth);
}

/** The room that the column of the sections and a scroll bar leave around the text. */
async function roomAroundText(page: Page) {
	return (page.viewportSize()?.width ?? 0) - (await textWidth(page));
}

/** Where the name of each entry of the page stands: in the margin, or above what it says. */
function namePlaces(page: Page) {
	return page.locator('.entry').evaluateAll((entries) =>
		entries.map((entry) => {
			const name = entry.querySelector('h3')?.getBoundingClientRect();
			const about = entry.querySelector('.about')?.getBoundingClientRect();
			return name && about && name.bottom <= about.top ? 'above' : 'margin';
		})
	);
}

/** The examples of the page, not their buttons, which name their zone as they do. */
function examples(page: Page) {
	return page.locator('div.example');
}

/**
 * Where the map of each example of `examples` stands: beside its code, under it, or nowhere, for an
 * example that the checks refuse.
 */
function mapPlaces(examples: Locator) {
	return examples.evaluateAll((all) =>
		all.map((example) => {
			const code = example.querySelector('.code')?.getBoundingClientRect();
			const map = example.querySelector('.map')?.getBoundingClientRect();
			if (!code || !map) return 'none';
			return map.top >= code.bottom ? 'under' : 'beside';
		})
	);
}

/** Clicks `link`, a part of the section, and waits until the text has scrolled to it. */
async function scrollTo(page: Page, link: Locator) {
	const address = (await link.getAttribute('href')) ?? '';
	await link.click();
	await expectScrolledTo(page, address.split('#')[1] ?? '');
}

/** The part marked in view, under its section in the column on the left: its title. */
async function expectHere(page: Page, part: string) {
	await expect(sections(page).locator('[aria-current="location"]')).toHaveText(part);
}

test('Help › Manual in a new tab opens the manual in a tab of its own, which goes back to the level of the tab that opened it', async ({
	page,
	context
}) => {
	await openLevelWith(page, 1, levelsDone(['first-steps']));
	await page.getByRole('menuitem', { name: 'Help', exact: true }).click();
	const row = page.getByRole('menu').getByRole('menuitem', { name: 'Manual in a new tab' });
	const [manual] = await Promise.all([context.waitForEvent('page'), row.click()]);
	await expect(manual.getByRole('heading', { level: 1 })).toHaveText('1. Getting started');
	await expect(manual).toHaveTitle('1. Getting started · Manual · Stepwise');
	await expect(wayBack(manual)).toHaveText('Back to 1. First steps');
	// The name leads nowhere: two tabs of Stepwise would follow.
	await expect(sections(manual).getByText('Stepwise', { exact: true })).toBeVisible();
	await expect(nameLink(manual)).toHaveCount(0);

	// The learner goes on to the next level in the first tab: the manual names it once it shows.
	await page.goto('levels/2');
	await expect(codeOf(page)).toBeVisible();
	await manual.evaluate(() => window.dispatchEvent(new Event('focus')));
	await expect(wayBack(manual)).toHaveText('Back to 2. Around the corner');

	// A section after the other, then the way back: the tab closes.
	await manual.getByRole('link', { name: '2. Commands' }).click();
	await expect(manual).toHaveURL(/\/manual\/commands$/);
	await expect(manual).toHaveTitle('2. Commands · Manual · Stepwise');
	await clickToClose(manual, wayBack(manual));
});

test('Every link of a level leads the one tab of the manual to its place, a new anchor of the section shown included', async ({
	page,
	context
}) => {
	await openLevelWith(page, 1, {
		'first-steps': { goalSeen: true },
		'around-the-corner': { done: true, passed: {} }
	});
	await page.getByRole('menuitem', { name: 'Help', exact: true }).click();
	const [manual] = await Promise.all([
		context.waitForEvent('page'),
		page.getByRole('menu').getByRole('menuitem', { name: 'Manual in a new tab' }).click()
	]);
	await expect(manual).toHaveURL(/\/manual$/);

	// The goal of the first level leads it to the top of its section.
	await page
		.getByRole('heading', { level: 1 })
		.getByRole('button', { name: 'First steps' })
		.click();
	const readFirst = page
		.getByRole('dialog', { name: 'First steps' })
		.getByRole('link', { name: 'Read the manual' });
	await readFirst.click();
	await expect(manual).toHaveURL(/\/manual\/getting-started$/);

	// The goal of the third level, to a part of the same section: the address changes its anchor
	// alone, and the page marks the part all the same.
	await page.goto('levels/3');
	await page
		.getByRole('dialog', { name: 'Mixed-up lines' })
		.getByRole('link', { name: 'Read the manual' })
		.click();
	await expect(manual).toHaveURL(/\/manual\/getting-started#from-top-to-bottom$/);
	await expectHere(manual, 'From top to bottom');

	// The legend, to another section.
	await page.getByRole('button', { name: 'Legend', exact: true }).click();
	await page
		.getByRole('dialog', { name: 'Legend of the map' })
		.getByRole('link', { name: 'The map in the manual' })
		.click();
	await expect(manual).toHaveURL(/\/manual\/the-map$/);
	await expect(wayBack(manual)).toHaveText('Back to 3. Mixed-up lines');
	expect(context.pages()).toHaveLength(2);
});

test('A browser that refuses to close the tab of the manual leads it to the level instead', async ({
	page,
	context
}) => {
	await openLevelWith(page, 1, {});
	await page.getByRole('menuitem', { name: 'Help', exact: true }).click();
	const [manual] = await Promise.all([
		context.waitForEvent('page'),
		page.getByRole('menu').getByRole('menuitem', { name: 'Manual in a new tab' }).click()
	]);
	await expect(wayBack(manual)).toHaveText('Back to 1. First steps');
	await manual.evaluate(() => {
		window.close = () => undefined;
	});
	await wayBack(manual).click();
	await expect(manual).toHaveURL(/\/levels\/1$/);
	await expect(codeOf(manual)).toBeVisible();
});

test('The manual opened by its address leads back to the home screen, in the same tab', async ({
	page
}) => {
	await page.goto('manual/commands');
	await expect(wayBack(page)).toHaveText('Back to All levels');
	await expect(nameLink(page)).toHaveAttribute('href', /\/levels$/);
	await wayBack(page).click();
	await expect(page).toHaveURL(/\/levels$/);
});

test('An anchor of the address shows its entry, and the part in view is marked while scrolling', async ({
	page
}) => {
	await page.goto('manual/commands#turn_right');
	const entry = page.locator('#turn_right');
	await expect(entry).toBeInViewport();
	await expectHere(page, 'Move');

	// A part of the column: the text scrolls to it, and it is marked.
	await scrollTo(page, sections(page).getByRole('link', { name: 'Paint' }));
	await expect(page.getByRole('heading', { name: 'Paint', level: 2 })).toBeInViewport();
	await expectHere(page, 'Paint');
	await expect(page).toHaveURL(/\/manual\/commands#paint$/);

	// A part near the end: it is marked, as the address names it.
	await scrollTo(page, sections(page).getByRole('link', { name: 'Write' }));
	await expect(page.getByRole('heading', { name: 'Write', level: 2 })).toBeInViewport();
	await expectHere(page, 'Write');
	await expect(page).toHaveURL(/\/manual\/commands#write$/);

	// Back to it from another section: the text shows that place again, marked.
	await sections(page).getByRole('link', { name: '1. Getting started' }).click();
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('1. Getting started');
	await page.goBack();
	await expect(page.getByRole('heading', { name: 'Write', level: 2 })).toBeInViewport();
	await expectHere(page, 'Write');

	// An anchor changed by the address alone: its part is marked.
	await page.evaluate(() => {
		location.hash = 'here_is';
	});
	await expect(page.locator('#here_is')).toBeInViewport();
	await expectHere(page, 'Sense');

	// The learner scrolls the text: the part in view follows it again.
	await page.getByRole('main').hover();
	await page.mouse.wheel(0, -100_000);
	await expectHere(page, 'Move');

	// An other name of an entry leads to it too.
	await page.goto('manual/commands#left_is_clear');
	await expect(page.locator('#front_is_clear')).toBeInViewport();
});

test('A part that the text cannot bring up to its top is marked all the same, until the learner scrolls', async ({
	page
}) => {
	// A high window: the first section hardly scrolls.
	await page.setViewportSize({ width: 1920, height: 1080 });
	await page.goto('manual/getting-started');
	await expectHere(page, 'One instruction per line');

	// A key held for a shortcut while the text scrolls moves nothing: the part stays marked.
	await sections(page).getByRole('link', { name: 'Comments' }).click();
	await page.keyboard.press('Shift');
	await expectScrolledTo(page, 'comments');
	const text = page.getByRole('main');
	expect(await text.evaluate((block) => block.scrollTop)).toBeGreaterThan(0);
	await expectHere(page, 'Comments');

	await page.getByRole('main').hover();
	await page.mouse.wheel(0, -100_000);
	await expectHere(page, 'One instruction per line');
});

test('An entry near the end of the text, opened by its address, marks its part', async ({
	page
}) => {
	await page.goto('manual/commands#print');
	await expect(page.locator('#print')).toBeInViewport();
	await expectHere(page, 'Write');
});

/**
 * Holds the fonts of the interface back until the function given back is called, its texts laid out
 * meanwhile in a smaller font, the same on every computer: the text of the manual grows once they
 * arrive.
 */
async function holdFonts(page: Page) {
	const { promise: released, resolve: release } = Promise.withResolvers<undefined>();
	// The font that stands in is one of them, under another address.
	await page.route(/\.woff2$/, async (route) => {
		await released;
		await route.continue();
	});
	await page.addInitScript(() => {
		// The page has no element yet: a style sheet of its own.
		const sheet = new CSSStyleSheet();
		sheet.replaceSync(`
			@font-face {
				font-family: 'Stand-in';
				src: url('/fonts/manrope/manrope-latin.woff2?stand-in');
				size-adjust: 80%;
			}
			:root {
				--font-text: 'Manrope', 'Stand-in' !important;
				--font-code: 'Source Code Pro', 'Stand-in' !important;
			}`);
		document.adoptedStyleSheets.push(sheet);
	});
	return async () => {
		await page.evaluate(() => document.fonts.load("1em 'Stand-in'"));
		release(undefined);
		await page.evaluate(() => document.fonts.ready);
	};
}

test('The place that the address names stays at the top of the text as the fonts arrive and as the window narrows, and the text scrolls from it at the first click', async ({
	page
}) => {
	const releaseFonts = await holdFonts(page);
	// The page is loaded once its fonts are: its text shows before.
	await page.goto('manual/loops#break', { waitUntil: 'domcontentloaded' });
	await expect(page.locator('#break')).toBeAttached();
	await releaseFonts();
	await expectScrolledTo(page, 'break');

	// Safari dropped this scroll, once it had kept the place itself.
	await scrollTo(page, sections(page).getByRole('link', { name: 'while' }));

	await page.setViewportSize({ width: 1000, height: 700 });
	await expectScrolledTo(page, 'while');
	await sections(page).getByRole('link', { name: '5. Loops' }).click();
	await expectScrolledTo(page, '');
});

/** The field of the search, at the top of the column of the sections. */
function searchField(page: Page) {
	return page.getByRole('combobox', { name: 'Search the manual' });
}

/** The result chosen, by the name it shows, above the sentence of its text if it has one. */
function chosenName(page: Page) {
	return page.getByRole('option', { selected: true }).locator('.name');
}

/**
 * The results of the search by their names, each group with its place, and those found in the texts
 * after what says so: what names their group.
 */
async function readResults(page: Page): Promise<[string, string[]][]> {
	const groups = page.getByRole('listbox', { name: 'Results of the search' }).getByRole('group');
	return Promise.all(
		(await groups.all()).map(async (group) => {
			const ids = ((await group.getAttribute('aria-labelledby')) ?? '').split(' ');
			const names = await Promise.all(
				ids.map(async (id) => (await page.locator(`[id="${id}"]`).textContent())?.trim())
			);
			return [names.join(': '), await group.locator('.name').allTextContents()];
		})
	);
}

test('The search lists the sections, the parts and the entries found, each under its place, and Enter opens the one chosen', async ({
	page
}) => {
	await page.goto('manual/commands');
	const field = searchField(page);
	await field.fill('paint');
	// The names, before what is found in the texts.
	await expect(page.getByRole('option').first()).toBeVisible();
	const count = await page.getByRole('option').count();
	await expect(sections(page).getByRole('status')).toHaveText(`${count.toString()} results`);
	expect((await readResults(page)).slice(0, 7)).toEqual([
		['2. Commands', ['Paint']],
		['2. Commands › Paint', ['start_painting(color)', 'stop_painting()']],
		['2. Commands › Sense', ['is_painting()']],
		['10. The map', ['Paint']],
		['10. The map › Paint', ['Paint', 'Painted passages']],
		['10. The map › Goals', ['Paint to do']],
		['In the explanations: Manual', ['2. Commands']]
	]);
	// The list of the sections gives way to the results.
	await expect(sections(page).getByRole('link', { name: '1. Getting started' })).toBeHidden();

	// The first result is chosen; the arrows move the choice, the last one before the first.
	const chosen = chosenName(page);
	await expect(chosen).toHaveText('Paint');
	await field.press('ArrowUp');
	await expect(page.getByRole('option').last()).toHaveAttribute('aria-selected', 'true');
	await field.press('ArrowDown');
	await field.press('ArrowDown');
	await field.press('ArrowDown');
	await expect(chosen).toHaveText('stop_painting()');
	await expect(field).toHaveAttribute(
		'aria-activedescendant',
		(await page.getByRole('option', { selected: true }).getAttribute('id')) ?? ''
	);

	// Enter opens it in the section shown: the text scrolls to it, the keyboard stays in the field
	// and the results stay, so that the next one opens as well.
	await field.press('Enter');
	await expectScrolledTo(page, 'stop_painting');
	await expect(page).toHaveURL(/\/manual\/commands#stop_painting$/);
	await expect(page.locator('#stop_painting')).toBeInViewport();
	await expect(field).toBeFocused();
	await expect(chosen).toHaveText('stop_painting()');

	// In another section: it opens at its place, the search still there.
	for (let press = 0; press < 4; press += 1) await field.press('ArrowDown');
	await expect(chosen).toHaveText('Painted passages');
	await field.press('Enter');
	await expect(page).toHaveURL(/\/manual\/the-map#painted-passages$/);
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('10. The map');
	await expect(page.locator('#painted-passages')).toBeInViewport();
	await expect(field).toBeFocused();
	await expect(field).toHaveValue('paint');

	// Escape clears the search: the sections come back, the part of the place opened marked.
	await field.press('Escape');
	await expect(field).toHaveValue('');
	await expectHere(page, 'Paint');
});

test('The search reads an underscore as a space, finds a section, and opens it at its top', async ({
	page
}) => {
	await page.goto('manual/loops#break');
	const field = searchField(page);
	await field.fill('turn left');
	expect((await readResults(page))[0]).toEqual(['2. Commands › Move', ['turn_left()']]);

	// A section lies in the manual itself; the one shown scrolls to its top.
	await field.fill('loop');
	expect((await readResults(page))[0]).toEqual(['Manual', ['5. Loops']]);
	const text = page.getByRole('main');
	expect(await text.evaluate((block) => block.scrollTop)).toBeGreaterThan(0);
	await field.press('Enter');
	await expectScrolledTo(page, '');
	await expect(page).toHaveURL(/\/manual\/loops$/);

	// A click opens a result too, and the keyboard stays in the field.
	await field.fill('comments');
	await page.locator('.name').getByText('Comments', { exact: true }).last().click();
	await expect(page).toHaveURL(/\/manual\/conventions#comments$/);
	await expect(page.getByRole('heading', { name: 'Comments', level: 2 })).toBeInViewport();
	await expect(field).toBeFocused();
	await expect(chosenName(page)).toHaveText('Comments');
});

test('The search finds what the texts say, on two lines at most, and Enter opens its place', async ({
	page
}) => {
	await page.goto('manual');
	const field = searchField(page);
	// Each word on its own, and whatever its ending: the text says *division*.
	await field.fill('divisions remainder');
	await expect(sections(page).getByRole('status')).toHaveText('1 result');
	expect(await readResults(page)).toEqual([['In the explanations: 6. Variables', ['Computing']]]);
	const chosen = page.getByRole('option', { selected: true });
	await expect(chosen.locator('.excerpt')).toHaveText(
		'%, which gives the remainder of that division: 7 % 2 is 1.'
	);
	await expect(chosen.locator('mark')).toHaveText(['remainder', 'division']);
	await field.press('Enter');
	await expect(page).toHaveURL(/\/manual\/variables#computing$/);
	await expect(field).toBeFocused();

	await field.fill('robot');
	const lines = await page.locator('.excerpt').evaluateAll((excerpts) =>
		excerpts.map((excerpt) => {
			const line = parseFloat(getComputedStyle(excerpt).lineHeight);
			return Math.round(excerpt.getBoundingClientRect().height / line);
		})
	);
	expect(lines.length).toBeGreaterThan(10);
	expect(Math.max(...lines)).toBe(2);
});

test('A result of the section shown, opened by Enter, marks its part, as a click does', async ({
	page
}) => {
	await page.goto('manual/commands');
	const field = searchField(page);
	for (const { query, part } of [
		{ query: 'drop', part: 'Carry' },
		{ query: 'print', part: 'Write' }
	]) {
		await field.fill(query);
		await field.press('Enter');
		await expectScrolledTo(page, query);
		await field.press('Escape');
		await expectHere(page, part);
	}
});

test('The section open, clicked in the column, scrolls its text to its top, its first part marked at once', async ({
	page
}) => {
	await page.goto('manual/commands#print');
	await expectHere(page, 'Write');
	const marked = sections(page).locator('[aria-current="location"]');
	await sections(page).getByRole('link', { name: '2. Commands' }).click();
	// Read as the text starts to scroll: the parts passed on the way are never marked.
	expect(await marked.textContent()).toBe('Move');
	await expectScrolledTo(page, '');
	await expectHere(page, 'Move');
	await expect(page).toHaveURL(/\/manual\/commands$/);
});

test('The search that finds nothing says so, and × clears it', async ({ page }) => {
	await page.goto('manual');
	const field = searchField(page);
	await field.fill('  pizza ');
	await expect(sections(page).getByRole('status')).toHaveText(
		'Nothing in the manual for “pizza”. Try the name of a command, such as forward, or a word such as loop.'
	);
	await expect(
		page.getByText('Try the name of a command, such as forward, or a word such as loop.', {
			exact: true
		})
	).toBeVisible();
	await expect(page.getByRole('option')).toHaveCount(0);

	await page.getByRole('button', { name: 'Clear the search' }).click();
	await expect(field).toHaveValue('');
	await expect(field).toBeFocused();
	await expect(sections(page).getByRole('link', { name: '10. The map' })).toBeVisible();
});

for (const [language, named] of [
	['en', 'English'],
	['fr', 'French']
] as const) {
	test(`No line of an example is cut, nor eats the margin that keeps it from its map, in ${named}`, async ({
		page
	}) => {
		await page.addInitScript((chosen) => {
			localStorage.setItem('stepwise.settings', JSON.stringify({ language: chosen, version: 1 }));
		}, language);
		expect(SECTIONS).toContain('commands');
		// The windows at the edge of each layout, the narrowest that keeps it, from the room that the
		// column of the sections and a scroll bar leave to the text; then the smallest window of the
		// manual.
		await page.goto('manual/commands');
		const around = await roomAroundText(page);
		const windows = [
			{ width: 1280, height: 720 },
			...TEXT_EDGES.map((edge) => ({ width: edge + around, height: 600 })),
			{ width: 800, height: 480 }
		];
		for (const section of SECTIONS) {
			await page.goto(`manual/${section}`);
			await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
			for (const shown of windows) {
				await page.setViewportSize(shown);
				// The words of a line end before the margin on its right: a line that goes past the
				// code draws over the map, or is cut by the edge of the example, which no scroll of
				// the code would show.
				const cut = await page.locator('.example .line').evaluateAll((lines) =>
					lines.flatMap((line) => {
						const text = document.createRange();
						text.selectNodeContents(line);
						const end =
							line.getBoundingClientRect().right - parseFloat(getComputedStyle(line).paddingRight);
						return text.getBoundingClientRect().right > end ? [line.textContent] : [];
					})
				);
				const size = `${String(shown.width)} × ${String(shown.height)}`;
				expect(cut, `${section}, at ${size}`).toStrictEqual([]);
			}
		}
	});
}

test('The layout of the manual holds at the edges of its text that the tests measure, and changes a pixel narrower', async ({
	page
}) => {
	const drawn = examples(page).locator('.map').first();
	await page.goto('manual/commands');
	await expect(drawn).toBeVisible();
	const around = await roomAroundText(page);

	/** Shows the text `width` pixels wide, and checks that it is. */
	async function textOf(width: number) {
		await page.setViewportSize({ width: width + around, height: 720 });
		expect(await textWidth(page)).toBe(width);
	}

	// The names in the margin, and the long condition of `return` beside its map.
	await textOf(NAMES_ABOVE_UNDER);
	expect(new Set(await namePlaces(page))).toStrictEqual(new Set(['margin']));
	await textOf(NAMES_ABOVE_UNDER - 1);
	expect(new Set(await namePlaces(page))).toStrictEqual(new Set(['above']));

	await page.goto('manual/functions');
	const longest = examples(page).filter({ hasText: 'here_is_painted' });
	await expect(longest.locator('.map')).toBeVisible();
	await textOf(NAMES_ABOVE_UNDER);
	expect(await mapPlaces(longest)).toStrictEqual(['beside']);
	await textOf(NAMES_ABOVE_UNDER - 1);
	expect(await mapPlaces(longest)).toStrictEqual(['under']);

	// A code of 34 characters beside its map.
	await page.goto('manual/conditions');
	const middle = examples(page).filter({ hasText: 'open on the right' });
	await expect(middle.locator('.map')).toBeVisible();
	await textOf(NARROW_MARGINS_UNDER);
	expect(await mapPlaces(middle)).toStrictEqual(['beside']);
	await textOf(NARROW_MARGINS_UNDER - 1);
	expect(await mapPlaces(middle)).toStrictEqual(['under']);

	// Every shorter code beside its map.
	await page.goto('manual/commands');
	await expect(drawn).toBeVisible();
	await textOf(MAPS_UNDER_UNDER);
	expect(new Set(await mapPlaces(examples(page)))).toStrictEqual(new Set(['beside']));
	await textOf(MAPS_UNDER_UNDER - 1);
	expect(new Set(await mapPlaces(examples(page)))).toStrictEqual(new Set(['under']));

	// The margins of the text: 40 pixels, then 16, then 12.
	const text = page.getByRole('main').locator('article');
	await textOf(NARROW_MARGINS_UNDER);
	await expect(text).toHaveCSS('padding-left', '40px');
	await textOf(NARROW_MARGINS_UNDER - 1);
	await expect(text).toHaveCSS('padding-left', '16px');
	await textOf(MAPS_UNDER_UNDER);
	await expect(text).toHaveCSS('padding-left', '16px');
	await textOf(MAPS_UNDER_UNDER - 1);
	await expect(text).toHaveCSS('padding-left', '12px');
});

test('In a narrow window, the name of an entry goes above it, and the map of an example under its code', async ({
	page
}) => {
	// The entries and their examples, read once their maps are drawn: an empty page would hold
	// nothing.
	const drawn = examples(page).locator('.map').first();
	await page.goto('manual/commands');
	await expect(drawn).toBeVisible();
	expect(new Set(await namePlaces(page))).toStrictEqual(new Set(['margin']));
	expect(new Set(await mapPlaces(examples(page)))).toStrictEqual(new Set(['beside']));

	// Too narrow for a name in the margin: it goes above its entry, as in the drawer.
	await page.setViewportSize({ width: 1024, height: 720 });
	expect(new Set(await namePlaces(page))).toStrictEqual(new Set(['above']));
	expect(new Set(await mapPlaces(examples(page)))).toStrictEqual(new Set(['beside']));

	// The long condition of `return` is the first to put its map under its code.
	await page.goto('manual/functions');
	const longest = examples(page).filter({ hasText: 'here_is_painted' });
	await expect(longest.locator('.map')).toBeVisible();
	expect(await mapPlaces(longest)).toStrictEqual(['under']);
	expect(
		new Set(await mapPlaces(examples(page).filter({ hasNotText: 'here_is_painted' })))
	).toStrictEqual(new Set(['beside']));

	// Too narrow for any code beside its map.
	await page.setViewportSize({ width: 800, height: 480 });
	await page.goto('manual/commands');
	await expect(drawn).toBeVisible();
	expect(new Set(await namePlaces(page))).toStrictEqual(new Set(['above']));
	expect(new Set(await mapPlaces(examples(page)))).toStrictEqual(new Set(['under']));
});

test('The manual shows in a window from 800 × 480 pixels, where the other screens show their message', async ({
	page
}) => {
	const larger = page.getByRole('heading', { name: 'Stepwise needs a larger window' });
	const title = page.getByRole('heading', { name: '2. Commands', level: 1 });
	await page.setViewportSize({ width: 800, height: 480 });
	await page.goto('manual/commands');
	await expect(title).toBeVisible();
	await expect(larger).toBeHidden();

	// A pixel lower: the message, which says the smallest window of the manual.
	await page.setViewportSize({ width: 800, height: 479 });
	await expect(larger).toBeVisible();
	await expect(page.getByText('At least 800 × 480 pixels. This one is 800 × 479.')).toBeVisible();

	// A pixel narrower: the window of a phone, as on every screen.
	await page.setViewportSize({ width: 799, height: 600 });
	await expect(page.getByRole('heading', { name: 'Stepwise needs a computer' })).toBeVisible();

	// The way back leads to the home screen in the same tab, which keeps the smallest window of
	// the other screens.
	await page.setViewportSize({ width: 1024, height: 720 });
	await expect(title).toBeVisible();
	await wayBack(page).click();
	await expect(page).toHaveURL(/\/levels$/);
	await expect(larger).toBeVisible();
	await expect(page.getByText('At least 1280 × 720 pixels.')).toBeVisible();
});

test('In a window too low for the column of the sections, the part marked stays in sight in it', async ({
	page
}) => {
	await page.setViewportSize({ width: 800, height: 480 });
	await page.goto('manual/errors');
	const marked = sections(page).locator('[aria-current="location"]');
	await expectHere(page, 'Reading an error');
	await expect(sections(page).getByRole('link', { name: 'RobotError' })).not.toBeInViewport({
		ratio: 1
	});

	// The text scrolled to its end marks its last part, which the column brings into sight.
	await page.getByRole('main').hover();
	await page.mouse.wheel(0, 100_000);
	await expectHere(page, 'RobotError');
	await expect(marked).toBeInViewport({ ratio: 1 });

	// And back to its top.
	await page.mouse.wheel(0, -100_000);
	await expectHere(page, 'Reading an error');
	await expect(marked).toBeInViewport({ ratio: 1 });

	// A window that grows lower, as a zoom makes it: the column follows too.
	await page.setViewportSize({ width: 800, height: 720 });
	await page.goto('manual/errors#roboterror');
	await expectHere(page, 'RobotError');
	await page.setViewportSize({ width: 800, height: 480 });
	await expect(marked).toBeInViewport({ ratio: 1 });
});

test('A table to look things up in heads each row with its first cell, a link to its part', async ({
	page
}) => {
	await page.goto('manual/conventions');
	const table = page.getByRole('table');
	await expect(table.getByRole('rowheader')).toHaveText([
		'Names in snake_case',
		'Clear names',
		'Four spaces',
		'Short lines',
		'One idea per function',
		'Comments'
	]);
	await table.getByRole('rowheader', { name: 'Comments' }).getByRole('link').click();
	await expect(page).toHaveURL(/\/manual\/conventions#comments$/);
	await expect(page.getByRole('heading', { name: 'Comments', level: 2 })).toBeInViewport();
});

test('The table of the families of Errors lists the common errors of each one under the other, each a link to its entry, named in the margin', async ({
	page
}) => {
	await page.goto('manual/errors#the-families');
	const syntax = page
		.getByRole('row')
		.filter({ has: page.getByRole('rowheader', { name: 'SyntaxError' }) });
	const links = syntax.getByRole('cell').last().getByRole('link');
	await expect(links).toHaveCount(5);
	// Each starts lower than the one before it.
	const tops = await links.evaluateAll((all) =>
		all.map((link) => link.getBoundingClientRect().top)
	);
	expect(new Set(tops).size).toBe(tops.length);
	expect(tops).toStrictEqual(tops.toSorted((a, b) => a - b));

	await links.first().click();
	await expect(page).toHaveURL(/\/manual\/errors#missing-colon$/);
	await expect(page.getByRole('heading', { name: 'A missing :', level: 3 })).toBeInViewport();
});

test('A tab in the code of an example is as wide as the four spaces of the editor', async ({
	page
}) => {
	await page.goto('manual/errors#tab');
	const widths = await page.locator('#tab div.example').evaluate((example) => {
		// The code of its first line, `repeat 2:`, gives the width of a character.
		const first = example.querySelector('.line .text');
		const tab = example.querySelector('.error-wave');
		return {
			character: (first?.getBoundingClientRect().width ?? 0) / (first?.textContent.length ?? 1),
			tab: tab?.textContent === '\t' ? tab.getBoundingClientRect().width : 0
		};
	});
	expect(widths.tab).toBeCloseTo(4 * widths.character, 0);
});

test('Each element of The map is drawn above its name in the margin, the robot facing each way, two to a row', async ({
	page
}) => {
	await page.goto('manual/the-map');
	const entries = page.locator('article .entry');
	// The entries are read once the section is there: an empty list would hold nothing.
	await expect(entries).toHaveCount(10);
	const places = await entries.evaluateAll((all) =>
		all.map((entry) => ({
			name: entry.querySelector('h3 .words')?.textContent,
			drawing: entry.querySelector('h3 .drawing')?.getBoundingClientRect(),
			words: entry.querySelector('h3 .words')?.getBoundingClientRect(),
			margin: entry.querySelector('h3')?.getBoundingClientRect()
		}))
	);
	expect(places.map(({ name }) => name)).toStrictEqual([
		'Floor',
		'Wall',
		'Paint',
		'Painted passages',
		'Item',
		'Robot',
		'Square',
		'Paint to do',
		'Item slot',
		'Goal not met'
	]);
	for (const { name, drawing, words, margin } of places) {
		expect(drawing?.bottom, `${String(name)}: above its name`).toBeLessThanOrEqual(words?.top ?? 0);
		expect(drawing?.left, `${String(name)}: in line with its name`).toBe(words?.left);
		// A drawing wider than the margin would reach the text of its entry.
		expect(drawing?.right, `${String(name)}: in the margin`).toBeLessThanOrEqual(
			margin?.right ?? 0
		);
	}

	const robot = page.locator('#robot .drawing svg');
	await expect(robot).toHaveCount(4);
	const rows = await robot.evaluateAll((cells) =>
		cells.map((cell) => cell.getBoundingClientRect().top)
	);
	expect(new Set(rows).size).toBe(2);
});

test('The text of the manual goes up to the right edge of the window, where its scroll bar stands', async ({
	page
}) => {
	for (const width of [1280, 1920]) {
		await page.setViewportSize({ width, height: 720 });
		await page.goto('manual/commands');
		const right = await page
			.getByRole('main')
			.evaluate((text) => text.getBoundingClientRect().right);
		expect(right, `at ${String(width)} pixels`).toBe(width);
		// Its column stays narrow enough to read, the room on its right left to the robot.
		const column = await page.locator('article').boundingBox();
		expect(column?.width, `at ${String(width)} pixels`).toBeLessThanOrEqual(840);
	}
});

/** The robot of the large screen, in the room on the right of the column of text. */
function robot(page: Page) {
	return page.locator('.robot');
}

/** The room that the robot keeps on each side of the bubble of its longest sentence. */
const ROBOT_MARGIN = 24;

/**
 * Counts in `data-pops` of the robot the animations that start in it from now on: one that a
 * check would read too late, once played, is counted all the same. Once per page, or each would be
 * counted twice.
 */
async function countPops(page: Page) {
	await robot(page).evaluate((room) => {
		room.dataset.pops = '0';
		room.addEventListener('animationstart', () => {
			room.dataset.pops = String(Number(room.dataset.pops) + 1);
		});
	});
}

test('On a large screen, the robot says one sentence on the right of the text, and the next one at each click on its head', async ({
	page
}) => {
	// Its pops counted before it shows: hidden in a window under the large screen.
	await page.setViewportSize({ width: 1280, height: 1080 });
	await page.goto('manual/commands');
	await countPops(page);
	await page.setViewportSize({ width: 1920, height: 1080 });
	const head = robot(page).locator('.head');
	const bubble = robot(page).locator('.shown');
	await expect(head).toBeVisible();

	// One of its sentences, which it measures in their order, and which doesn't pop.
	const sayings = await robot(page).locator('.sayings p').allTextContents();
	const first = (await bubble.textContent()) ?? '';
	expect(sayings).toContain(first);
	await expect(bubble).toHaveCSS('animation-name', 'none');
	await expect(robot(page)).toHaveAttribute('data-pops', '0');
	const after = (saying: string) =>
		sayings.at((sayings.indexOf(saying) + 1) % sayings.length) ?? '';
	const next = after(first);

	// Centered in the room on the right of the column of text, above the head.
	const room = await page.locator('article').evaluate((column) => ({
		left: column.getBoundingClientRect().right,
		right: window.innerWidth
	}));
	const said = await bubble.boundingBox();
	const drawn = await head.boundingBox();
	if (!said || !drawn) throw new Error('the bubble or the head of the robot isn’t drawn');
	expect(Math.abs(said.x + said.width / 2 - (room.left + room.right) / 2)).toBeLessThan(1);
	expect(said.y + said.height).toBeLessThanOrEqual(drawn.y);

	// A click says the next sentence, the keyboard staying in the text; the new one pops.
	const text = page.getByRole('main');
	await text.focus();
	await head.click();
	await expect(bubble).toHaveText(next);
	await expect(text).toBeFocused();
	await expect(robot(page)).toHaveAttribute('data-pops', '1');
	// Once, never again when the robot shows again in a window widened.
	await expect(bubble).toHaveCSS('animation-name', 'none');
	await page.setViewportSize({ width: 1280, height: 1080 });
	await expect(head).toBeHidden();
	await page.setViewportSize({ width: 1920, height: 1080 });
	await expect(bubble).toHaveText(next);
	await expect(bubble).toHaveCSS('animation-name', 'none');
	await expect(robot(page)).toHaveAttribute('data-pops', '1');

	// A decoration: a screen reader doesn't read it, and Tab never reaches its head.
	expect(await robot(page).ariaSnapshot()).toBe('');
	await expect(head).toHaveAttribute('tabindex', '-1');

	// One sentence per visit: another section keeps it.
	await sections(page).getByRole('link', { name: '4. Conditions' }).click();
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('4. Conditions');
	await expect(bubble).toHaveText(next);

	// The wheel over the bubble scrolls the text under it.
	const over = await bubble.boundingBox();
	if (!over) throw new Error('the bubble of the robot isn’t drawn');
	await page.mouse.move(over.x + over.width / 2, over.y + over.height / 2);
	await page.mouse.wheel(0, 300);
	await expect.poll(() => text.evaluate((block) => block.scrollTop)).toBeGreaterThan(0);

	// For a learner who asked for less motion, the new sentence doesn't pop, nor later, when they
	// no longer ask.
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await head.click();
	await expect(bubble).toHaveText(after(next));
	await expect(bubble).toHaveCSS('animation-name', 'none');
	await expect(robot(page)).toHaveAttribute('data-pops', '1');
	await page.emulateMedia({ reducedMotion: 'no-preference' });
	await expect(bubble).toHaveCSS('animation-name', 'none');
	await expect(robot(page)).toHaveAttribute('data-pops', '1');
});

test('The robot shows only where its longest sentence fits beside the column of text', async ({
	page
}) => {
	await page.setViewportSize({ width: 1920, height: 1080 });
	await page.goto('manual/commands');
	const head = robot(page).locator('.head');
	await expect(head).toBeVisible();
	const longest = await robot(page)
		.locator('.sayings')
		.evaluate((sayings) => sayings.clientWidth);
	const column = await page
		.locator('article')
		.evaluate((article) => article.getBoundingClientRect().right);
	const from = column + longest + 2 * ROBOT_MARGIN;
	// The column of the sections keeps its width from the large screen on, where the robot shows.
	expect(from).toBeGreaterThanOrEqual(1600);

	// Each width from one where it shows: a head hidden already would be found hidden before the
	// page measures the new window. Never below the large screen, even where its sentence would fit
	// beside the narrower column of the sections, as at 1599 pixels.
	for (const width of [from - 1, 1599, 1280]) {
		await page.setViewportSize({ width: from, height: 900 });
		await expect(head).toBeVisible();
		await page.setViewportSize({ width, height: 900 });
		await expect(head).toBeHidden();
	}
});

test('The lists of the column of the sections are no stop of Tab, even where they scroll', async ({
	page
}) => {
	await page.setViewportSize({ width: 800, height: 480 });
	await page.goto('manual/commands');
	const list = page.locator('.sections');
	await expect(list).toBeVisible();
	expect(await list.evaluate((block) => block.scrollHeight > block.clientHeight)).toBe(true);
	await searchField(page).focus();
	await page.keyboard.press('Tab');
	await expect(sections(page).getByRole('link', { name: '1. Getting started' })).toBeFocused();

	// The results, whose choice moves with the arrows of the field, then the way back.
	await searchField(page).fill('a');
	const results = page.locator('.results');
	await expect(results).toBeVisible();
	expect(await results.evaluate((block) => block.scrollHeight > block.clientHeight)).toBe(true);
	await page.keyboard.press('Tab');
	await expect(page.getByRole('button', { name: 'Clear the search' })).toBeFocused();
	await page.keyboard.press('Tab');
	await expect(wayBack(page)).toBeFocused();
});

test('The column of the sections shows every section and every part of the open one, in the smallest window', async ({
	page
}) => {
	// The one list of the parts fits whole in the smallest window of the other screens, that of the
	// tests (`SMALLEST_WINDOW`); only a lower window, where the manual shows too, makes it scroll.
	for (const name of SECTIONS) {
		await page.goto(`manual/${name}`);
		const links = sections(page).locator('.section, .part');
		// The links are read once the column is there: an empty list would hold nothing.
		await expect(links.first()).toBeVisible();
		for (const link of await links.all()) {
			await expect(link, `in ${name}`).toBeInViewport({ ratio: 1 });
		}
	}
});

test('The manual shows its first section at its own address', async ({ page }) => {
	await page.goto('manual');
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('1. Getting started');
	await expect(
		page.getByRole('navigation', { name: 'Sections of the manual' }).getByRole('link', {
			name: '1. Getting started'
		})
	).toHaveAttribute('aria-current', 'page');
});

/** The example of an entry, by its anchor. */
function exampleOf(page: Page, entry: string) {
	return page.locator(`#${entry} div.example`);
}

/** The button in the corner of an example, by what it does now. */
function exampleButton(example: Locator, does: 'play' | 'stop') {
	return example.getByRole('button', {
		name: does === 'play' ? 'Run the example' : 'Stop and put the map back'
	});
}

/**
 * Writes down each line that `example` lights, in order, as it comes: a line lit for half a
 * second can be missed by an assertion that polls (see `followLitLines`).
 */
async function followExampleLines(example: Locator): Promise<() => Promise<string[]>> {
	const record = await example.evaluateHandle((block) => {
		const lit: string[] = [];
		new MutationObserver(() => {
			const line = block.querySelector('.line.current')?.textContent;
			if (line !== undefined && lit.at(-1) !== line) lit.push(line);
		}).observe(block, { subtree: true, attributes: true, attributeFilter: ['class'] });
		return lit;
	});
	return () => record.jsonValue();
}

test('An example plays on its map, its lines lit one after the other, and its console says what it printed', async ({
	page
}) => {
	await page.goto('manual/commands#print');
	const example = exampleOf(page, 'print');
	// The lines shown, over those of the room kept for them, unseen.
	const printed = example.locator('.console p:visible');
	await expect(example.getByText('Console', { exact: true })).toBeVisible();
	await expect(printed).toHaveCount(0);
	const start = await robotCellIn(example);
	const height = await example.evaluate((block) => block.getBoundingClientRect().height);
	const lit = await followExampleLines(example);
	await holdClock(page);
	await exampleButton(example, 'play').click();
	await expect(exampleButton(example, 'stop')).toBeFocused();
	// At its end, ▶ comes back, the map on its last step, no line lit.
	await page.clock.runFor(10_000);
	await expect(exampleButton(example, 'play')).toBeVisible();
	expect(await lit()).toStrictEqual([
		'let distance = 0',
		'repeat 3:',
		'    forward()',
		'    distance = distance + 1',
		'repeat 3:',
		'    forward()',
		'    distance = distance + 1',
		'repeat 3:',
		'    forward()',
		'    distance = distance + 1',
		'repeat 3:',
		'print("Distance:", distance)'
	]);
	await expect(printed).toHaveText(['Distance: 3']);
	// Its console had the room of that line from the start: the example kept its size.
	expect(await example.evaluate((block) => block.getBoundingClientRect().height)).toBe(height);
	await expect(example.locator('.line.current')).toHaveCount(0);
	expect(await robotCellIn(example)).not.toBe(start);
});

test('■ stops an example and puts its map back, and another example played does the same', async ({
	page
}) => {
	await page.goto('manual/commands#forward');
	const forward = exampleOf(page, 'forward');
	const turn = exampleOf(page, 'turn_left');
	const start = await robotCellIn(forward);
	await exampleButton(forward, 'play').click();
	await expect.poll(() => robotCellIn(forward)).not.toBe(start);
	await exampleButton(forward, 'stop').click();
	await expect(exampleButton(forward, 'play')).toBeFocused();
	await expect(forward.locator('.line.current')).toHaveCount(0);
	expect(await robotCellIn(forward)).toBe(start);
	// One at a time: ▶ on another puts the one that plays back at its start.
	await exampleButton(forward, 'play').click();
	await expect.poll(() => robotCellIn(forward)).not.toBe(start);
	await exampleButton(turn, 'play').click();
	await expect(exampleButton(forward, 'play')).toBeVisible();
	await expect(forward.locator('.line.current')).toHaveCount(0);
	expect(await robotCellIn(forward)).toBe(start);
	await expect(exampleButton(turn, 'stop')).toBeVisible();
});

test('The button of an example covers none of its code', async ({ page }) => {
	for (const section of SECTIONS) {
		await page.goto(`manual/${section}`);
		await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
		// An example that the checks refuse has no button.
		const covered = await page.locator('div.example:not(.refused)').evaluateAll((examples) =>
			examples.flatMap((example) => {
				const button = example.querySelector('button')?.getBoundingClientRect();
				if (!button) return ['an example without its button'];
				return [...example.querySelectorAll('.line')].flatMap((line) => {
					const text = document.createRange();
					text.selectNodeContents(line);
					const words = text.getBoundingClientRect();
					const meets =
						words.width > 0 &&
						words.right > button.left &&
						words.bottom > button.top &&
						words.top < button.bottom;
					return meets ? [line.textContent] : [];
				});
			})
		);
		expect(covered, section).toStrictEqual([]);
	}
});

test('An example with an error shows it: one that the checks refuse at once, one that stops on it once played', async ({
	page
}) => {
	await page.goto('manual/errors#reading-an-error');
	const refused = page.locator('div.example').nth(0);
	const stops = page.locator('div.example').nth(1);
	// The error listed, over the one held unseen for its room.
	const error = (example: Locator) => example.locator('.console .error:visible');

	// Refused: neither map nor ▶, its lines numbered, its error under its wave and in its console.
	await expect(refused.getByRole('button')).toHaveCount(0);
	await expect(refused.locator('.number')).toHaveText(['1', '2']);
	await expect(refused.locator('.error-wave')).toHaveText('foward');
	await expect(error(refused)).toContainText(['Ln 2']);
	await expect(error(refused)).toContainText('NameError: No function is named foward.');

	// Stopped on it: nothing in its console until then, which keeps its room.
	await expect(error(stops)).toHaveCount(0);
	const height = await stops.evaluate((block) => block.getBoundingClientRect().height);
	await exampleButton(stops, 'play').click();
	await expect(exampleButton(stops, 'stop')).toBeFocused();
	// While it plays, nothing in its console nor on its line.
	await expect(stops.locator('.line.current')).toHaveText('1repeat 4:');
	await expect(error(stops)).toHaveCount(0);
	await expect(stops.locator('.line.failed')).toHaveCount(0);
	await expect(exampleButton(stops, 'play')).toBeVisible({ timeout: 15_000 });
	await expect(stops.locator('.line.failed')).toHaveText('2    forward()');
	await expect(error(stops)).toContainText('RobotError: The robot bumped into a wall.');
	expect(await stops.evaluate((block) => block.getBoundingClientRect().height)).toBe(height);
	// ▶ again plays it from its start, the error gone until it comes again.
	await exampleButton(stops, 'play').click();
	await expect(stops.locator('.line.failed')).toHaveCount(0);
	await expect(error(stops)).toHaveCount(0);
});
