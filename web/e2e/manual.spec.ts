// The page of the manual (see Manual in specs.md): the way back, which closes the tab that a level
// opened and names that level as the tab shows it now, or leads to the home screen in the same tab;
// the address of a section and of its anchors; the part in view, marked while the text scrolls.
import type { Page } from '@playwright/test';
import { codeOf, expect, levelsDone, openLevelWith, test } from './test-support.ts';

/** The way back, at the bottom of the column of the sections. */
function wayBack(page: Page) {
	return page.getByRole('navigation', { name: 'Sections of the manual' }).locator('.back');
}

/** The parts of the section in On this page, by their titles. */
function onThisPage(page: Page) {
	return page.getByRole('navigation', { name: 'On this page' });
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
	await expect(wayBack(manual)).toHaveText('Back to 1. First steps');
	// The name leads nowhere: two tabs of Stepwise would follow.
	await expect(manual.getByRole('link', { name: 'All levels' })).toHaveCount(0);

	// The learner goes on to the next level in the first tab: the manual names it once it shows.
	await page.goto('levels/2');
	await expect(codeOf(page)).toBeVisible();
	await manual.evaluate(() => window.dispatchEvent(new Event('focus')));
	await expect(wayBack(manual)).toHaveText('Back to 2. Around the corner');

	// A section after the other, then the way back: the tab closes.
	await manual.getByRole('link', { name: '2. Commands' }).click();
	await expect(manual).toHaveURL(/\/manual\/commands$/);
	await wayBack(manual).click();
	await expect.poll(() => manual.isClosed()).toBe(true);
});

test('The manual opened by its address leads back to the home screen, in the same tab', async ({
	page
}) => {
	await page.goto('manual/commands');
	await expect(wayBack(page)).toHaveText('Back to all levels');
	await expect(page.getByRole('link', { name: 'All levels' })).toBeVisible();
	await wayBack(page).click();
	await expect(page).toHaveURL(/\/levels$/);
});

test('An anchor of the address shows its entry, and the part in view is marked while scrolling', async ({
	page
}) => {
	await page.goto('manual/commands#turn_right');
	const entry = page.locator('#turn_right');
	await expect(entry).toBeInViewport();
	await expect(onThisPage(page).getByRole('link', { name: 'Move' })).toHaveClass(/is-here/);

	// A part of On this page: the text scrolls to it, and it is marked, in both lists.
	await onThisPage(page).getByRole('link', { name: 'Colors' }).click();
	await expect(page.getByRole('heading', { name: 'Colors', level: 2 })).toBeInViewport();
	await expect(onThisPage(page).getByRole('link', { name: 'Colors' })).toHaveClass(/is-here/);
	await expect(page).toHaveURL(/\/manual\/commands#colors$/);
	await expect(
		page
			.getByRole('navigation', { name: 'Sections of the manual' })
			.getByRole('link', { name: 'Colors' })
	).toHaveClass(/is-here/);

	// An other name of an entry leads to it too.
	await page.goto('manual/commands#left_is_clear');
	await expect(page.locator('#front_is_clear')).toBeInViewport();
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
