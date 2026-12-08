// The page of the manual (see Manual in specs.md): the way back, which closes the tab that a level
// opened and names that level as the tab shows it now, or leads to the home screen in the same tab;
// the address of a section and of its anchors; the part in view, marked while the text scrolls;
// the examples, whose lines are never cut.
import { readdirSync } from 'node:fs';
import type { Locator, Page } from '@playwright/test';
import { codeOf, expect, levelsDone, openLevelWith, test } from './test-support.ts';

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

/** The parts of the section in On this page, by their titles. */
function onThisPage(page: Page) {
	return page.getByRole('navigation', { name: 'On this page' });
}

/**
 * Runs `act`, which scrolls the text smoothly, and waits until the text has stopped: its
 * `scrollend`, listened to before `act`, so that the end is never read before the start.
 */
async function scrolling(page: Page, act: () => Promise<void>) {
	const ended = page.getByRole('main').evaluate(
		(text) =>
			new Promise<void>((done) => {
				text.addEventListener('scrollend', () => done(), { once: true });
			})
	);
	await act();
	await ended;
}

/** Clicks `link`, a part of the section, and waits until the text has scrolled to it. */
async function scrollTo(page: Page, link: Locator) {
	await scrolling(page, () => link.click());
}

/** The part marked in view in both lists: its title in each. */
async function expectHere(page: Page, part: string) {
	for (const list of [onThisPage(page), sections(page)]) {
		await expect(list.locator('[aria-current="location"]')).toHaveText(part);
	}
}

test('Help › Manual opens the manual in a tab of its own, which goes back to the level of the tab that opened it', async ({
	page,
	context
}) => {
	await openLevelWith(page, 1, levelsDone(['first-steps']));
	await page.getByRole('menuitem', { name: 'Help', exact: true }).click();
	const [manual] = await Promise.all([
		context.waitForEvent('page'),
		page.getByRole('menu').getByRole('menuitem', { name: 'Manual' }).click()
	]);
	await expect(manual.getByRole('heading', { level: 1 })).toHaveText('1. Your first program');
	await expect(manual).toHaveTitle('1. Your first program · Manual · Stepwise');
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
	await wayBack(manual).click();
	await expect.poll(() => manual.isClosed()).toBe(true);
});

test('A browser that refuses to close the tab of the manual leads it to the level instead', async ({
	page,
	context
}) => {
	await openLevelWith(page, 1, {});
	await page.getByRole('menuitem', { name: 'Help', exact: true }).click();
	const [manual] = await Promise.all([
		context.waitForEvent('page'),
		page.getByRole('menu').getByRole('menuitem', { name: 'Manual' }).click()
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
	await expect(wayBack(page)).toHaveText('Back to all levels');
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

	// A part of the column: the text scrolls to it, and it is marked, in both lists.
	await scrollTo(page, sections(page).getByRole('link', { name: 'Paint' }));
	await expect(page.getByRole('heading', { name: 'Paint', level: 2 })).toBeInViewport();
	await expectHere(page, 'Paint');
	await expect(page).toHaveURL(/\/manual\/commands#paint$/);

	// A part of On this page, near the end: it is marked, as the address names it.
	await scrollTo(page, onThisPage(page).getByRole('link', { name: 'Write' }));
	await expect(page.getByRole('heading', { name: 'Write', level: 2 })).toBeInViewport();
	await expectHere(page, 'Write');
	await expect(page).toHaveURL(/\/manual\/commands#write$/);

	// Back to it from another section: the text shows that place again, marked.
	await sections(page).getByRole('link', { name: '1. Your first program' }).click();
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('1. Your first program');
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
	await page.goto('manual/your-first-program');
	await expectHere(page, 'One instruction per line');

	// A key held for a shortcut while the text scrolls moves nothing: the part stays marked.
	await scrolling(page, async () => {
		await onThisPage(page).getByRole('link', { name: 'Comments' }).click();
		await page.keyboard.press('Shift');
	});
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

test('No line of an example is cut', async ({ page }) => {
	expect(SECTIONS).toContain('commands');
	for (const section of SECTIONS) {
		await page.goto(`manual/${section}`);
		await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
		const cut = await page
			.locator('.example pre')
			.evaluateAll((blocks) =>
				blocks
					.filter((block) => block.scrollWidth > block.clientWidth)
					.map((block) => block.textContent)
			);
		expect(cut, section).toStrictEqual([]);
	}
});

test('The manual shows its first section at its own address', async ({ page }) => {
	await page.goto('manual');
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('1. Your first program');
	await expect(
		page.getByRole('navigation', { name: 'Sections of the manual' }).getByRole('link', {
			name: '1. Your first program'
		})
	).toHaveAttribute('aria-current', 'page');
});
