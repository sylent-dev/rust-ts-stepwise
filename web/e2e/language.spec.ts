// The choice of the language (see Interface language in specs.md): **EN · FR** beside the gear
// of the title screen and **Language** in the settings, the language of the browser until the
// learner chooses; a change reloads the page in the language chosen, the screen found as it was
// left, and every other tab with it. These tests check the wiring; the texts of each language are
// checked by the tests of Vitest.
import type { Page } from '@playwright/test';
import { expect, test, titleScreen, sceneRobot } from './test-support.ts';

/** The choice of the language on the title screen. */
function languageCodes(page: Page) {
	return page.getByRole('group', { name: 'Language' });
}

/** The settings, open. */
function settingsPanel(page: Page) {
	return page.getByRole('dialog', { name: 'Settings' });
}

/** The language of the page, as its script gave it. */
async function expectLanguage(page: Page, language: string): Promise<void> {
	await expect(page.locator('html')).toHaveAttribute('lang', language);
}

/** The language that the settings saved, if any. */
async function savedLanguage(page: Page): Promise<unknown> {
	return page.evaluate(() => {
		const saved: unknown = JSON.parse(localStorage.getItem('stepwise.settings') ?? '{}');
		return typeof saved === 'object' && saved !== null && 'language' in saved
			? saved.language
			: undefined;
	});
}

test('The title screen shows EN · FR beside the gear, the language of the browser chosen', async ({
	page
}) => {
	await page.goto('');
	await expectLanguage(page, 'en');
	const english = languageCodes(page).getByRole('button', { name: 'English' });
	const french = languageCodes(page).getByRole('button', { name: 'Français' });
	await expect(english).toHaveText('EN');
	await expect(english).toHaveAttribute('aria-pressed', 'true');
	await expect(french).toHaveText('FR');
	await expect(french).toHaveAttribute('aria-pressed', 'false');
	await expect(french).toHaveAttribute('lang', 'fr');
	expect(await savedLanguage(page)).toBeUndefined();
});

test.describe('A browser in French', () => {
	test.use({ locale: 'fr-FR' });

	test('opens Stepwise in French, which the settings don’t save', async ({ page }) => {
		await page.goto('');
		await expectLanguage(page, 'fr');
		await expect(languageCodes(page).getByRole('button', { name: 'Français' })).toHaveAttribute(
			'aria-pressed',
			'true'
		);
		expect(await savedLanguage(page)).toBeUndefined();
	});

	test('keeps English once the learner has chosen it', async ({ page }) => {
		await page.goto('');
		await languageCodes(page).getByRole('button', { name: 'English' }).click();
		await expectLanguage(page, 'en');
		expect(await savedLanguage(page)).toBe('en');
		await page.goto('levels');
		await expectLanguage(page, 'en');
	});
});

test.describe('A new language', () => {
	test.use({ reducedMotion: 'no-preference' });

	test('chosen on the title screen reloads it in that language, at rest, without its scene', async ({
		page
	}) => {
		await page.goto('');
		await expect(titleScreen(page)).toHaveAttribute('data-scene', 'played', { timeout: 6000 });
		await languageCodes(page).getByRole('button', { name: 'Français' }).click();
		await expectLanguage(page, 'fr');
		await expect(titleScreen(page)).toHaveAttribute('data-scene', 'played');
		await expect(sceneRobot(page)).toHaveCount(0);
		expect(await savedLanguage(page)).toBe('fr');

		// The next screen opens as usual, and so does the title screen after it.
		await page.getByRole('button', { name: 'Play' }).click();
		await expect(page).toHaveURL(/\/levels$/);
		await page.getByTitle('Title screen').click();
		await expect(titleScreen(page)).toHaveAttribute('data-scene', 'playing');
	});

	test('chosen in the settings reloads the screen with the settings open, the keyboard on it', async ({
		page
	}) => {
		await page.goto('sandbox');
		await page.getByRole('button', { name: 'Settings' }).click();
		await settingsPanel(page).getByText('Français').click();
		await expectLanguage(page, 'fr');
		await expect(page).toHaveURL(/\/sandbox$/);
		const french = settingsPanel(page).getByRole('radio', { name: 'Français' });
		await expect(french).toBeChecked();
		await expect(french).toBeFocused();

		// Closed, then opened again, the panel gives the keyboard to its cross, as usual.
		await page.keyboard.press('Escape');
		await expect(settingsPanel(page)).toBeHidden();
		await page.getByRole('button', { name: 'Settings' }).click();
		await expect(settingsPanel(page).getByRole('button', { name: 'Close' })).toBeFocused();
	});

	test('reloads every other tab of Stepwise in it', async ({ page, context }) => {
		await page.goto('levels');
		const other = await context.newPage();
		await other.goto('');
		await languageCodes(other).getByRole('button', { name: 'Français' }).click();
		await expectLanguage(other, 'fr');
		await expectLanguage(page, 'fr');
		await expect(page).toHaveURL(/\/levels$/);
	});

	test('reloads the page in it in a browser that refuses to save, by its address', async ({
		page
	}) => {
		await page.addInitScript(() => {
			Storage.prototype.setItem = () => {
				throw new DOMException('The quota has been exceeded.', 'QuotaExceededError');
			};
		});
		await page.goto('');
		await languageCodes(page).getByRole('button', { name: 'Français' }).click();
		await expectLanguage(page, 'fr');
		await expect(page).toHaveURL(/\?language=fr$/);
	});
});
