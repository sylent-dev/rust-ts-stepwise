// The title screen (see Title screen in specs.md): the first screen, at `/`, with the name of
// Stepwise and one button, **Play** until the learner has opened a level, then **Continue**, both
// leading to the home screen, at `/levels`, whose name leads back; the gear opens the settings.
import { expect, openLevelWith, test } from './test-support.ts';

test('At the first visit, Play opens the home screen, from a click or the keyboard', async ({
	page
}) => {
	await page.goto('');
	await expect(page).toHaveTitle('Stepwise');
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Stepwise');
	await page.keyboard.press('Tab');
	await expect(page.getByRole('button', { name: 'Play' })).toBeFocused();
	await page.keyboard.press('Enter');
	await expect(page).toHaveURL(/\/levels$/);
	await expect(page).toHaveTitle('All levels · Stepwise');

	await page.goto('');
	await page.getByRole('button', { name: 'Play' }).click();
	await expect(page).toHaveURL(/\/levels$/);
});

test('Once a level has been opened, the title screen says Continue', async ({ page }) => {
	await openLevelWith(page, 1, {});
	await page.goto('');
	await expect(page.getByRole('button', { name: 'Continue' })).toBeVisible();
	await expect(page.getByRole('button', { name: 'Play' })).toHaveCount(0);
	await page.getByRole('button', { name: 'Continue' }).click();
	await expect(page).toHaveURL(/\/levels$/);
});

test('The core loads while the title shows, before Play', async ({ page }) => {
	const core = page.waitForRequest(/\.wasm$/);
	await page.goto('');
	await core;
});

test('The settings alone leave Play', async ({ page }) => {
	await page.goto('');
	await page.evaluate(() => {
		localStorage.setItem('stepwise.settings', JSON.stringify({ speed: 'instant', version: 1 }));
	});
	await page.reload();
	await expect(page.getByRole('button', { name: 'Play' })).toBeVisible();
});

test('The gear opens the settings', async ({ page }) => {
	await page.goto('');
	await page.getByRole('button', { name: 'Settings' }).click();
	await expect(page.getByRole('dialog', { name: 'Settings' })).toBeVisible();
});

test('The name of the home screen leads back to the title screen', async ({ page }) => {
	await page.goto('levels');
	await page.getByTitle('Title screen').click();
	await expect(page.getByRole('button', { name: 'Play' })).toBeVisible();
	await expect(page).toHaveTitle('Stepwise');
});
