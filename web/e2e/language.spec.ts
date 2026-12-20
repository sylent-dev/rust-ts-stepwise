// The choice of the language (see Interface language in specs.md): **EN · FR** beside the gear
// of the title screen and **Language** in the settings, the language of the browser until the
// learner chooses; a change reloads the page in the language chosen, the screen found as it was
// left, and every other tab with it. These tests check the wiring; the texts of each language are
// checked by the tests of Vitest.
import type { Page } from '@playwright/test';
import { expect, test, titleScreen } from './test-support.ts';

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

/**
 * The title screen, at rest from the moment it shows, its scene never played: read once, never
 * waited for, since a scene that played would end within the wait of `expect`.
 */
async function expectAtRestAtOnce(page: Page): Promise<void> {
	await expect(titleScreen(page)).toBeAttached();
	expect(await titleScreen(page).getAttribute('data-scene')).toBe('played');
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
		await expectAtRestAtOnce(page);
		expect(await savedLanguage(page)).toBe('fr');

		// The next screen opens as usual, and so does the title screen after it.
		await page.getByRole('button', { name: 'Play' }).click();
		await expect(page).toHaveURL(/\/levels$/);
		await page.getByTitle('Title screen').click();
		await expect(titleScreen(page)).toHaveAttribute('data-scene', 'playing');
	});

	// The gear of a header, and the name of the settings on the home screen.
	for (const screen of ['sandbox', 'levels']) {
		test(`chosen in the settings reloads the screen with the settings open, the keyboard on it: ${screen}`, async ({
			page
		}) => {
			await page.goto(screen);
			await page.getByRole('button', { name: 'Settings' }).click();
			await settingsPanel(page).getByText('Français').click();
			await expectLanguage(page, 'fr');
			await expect(page).toHaveURL(new RegExp(`/${screen}$`));
			const french = settingsPanel(page).getByRole('radio', { name: 'Français' });
			await expect(french).toBeChecked();
			await expect(french).toBeFocused();

			// Closed, it gives the keyboard back to its button; opened again, to its cross, as usual.
			await page.keyboard.press('Escape');
			await expect(settingsPanel(page)).toBeHidden();
			await expect(page.getByRole('button', { name: 'Settings' })).toBeFocused();
			await page.getByRole('button', { name: 'Settings' }).click();
			await expect(settingsPanel(page).getByRole('button', { name: 'Close' })).toBeFocused();
		});
	}

	test('reloads every other tab of Stepwise in it, once', async ({ page, context }) => {
		await page.goto('levels');
		let loads = 0;
		page.on('load', () => (loads += 1));
		const other = await context.newPage();
		await other.goto('');
		await languageCodes(other).getByRole('button', { name: 'Français' }).click();
		await expectLanguage(other, 'fr');
		await expectLanguage(page, 'fr');
		await expect(page).toHaveURL(/\/levels$/);
		await expect.poll(() => loads).toBe(1);
		// Long enough for a second reload, which a page that heard its own reload would start.
		await page.waitForTimeout(500);
		expect(loads).toBe(1);
	});

	test('reloads the page in it in a browser that refuses to save, by its address', async ({
		page
	}) => {
		// The storage of the website is full; the one of the tab, which the reload uses, isn't.
		await page.addInitScript(() => {
			// eslint-disable-next-line @typescript-eslint/unbound-method -- called below on the storage it was called on, by `call`.
			const setItem = Storage.prototype.setItem;
			Storage.prototype.setItem = function (this: Storage, key: string, value: string) {
				if (this === window.localStorage) {
					throw new DOMException('The quota has been exceeded.', 'QuotaExceededError');
				}
				setItem.call(this, key, value);
			};
		});
		await page.goto('');
		await languageCodes(page).getByRole('button', { name: 'Français' }).click();
		await expectLanguage(page, 'fr');
		await expect(page).toHaveURL(/\?language=fr$/);
		await expectAtRestAtOnce(page);
	});
});
