// The choice of the language (see Interface language in specs.md): **EN · FR** beside the gear
// of the title screen and **Language** in the settings, the language of the browser until the
// learner chooses; a change reloads the page in the language chosen, the screen found as it was
// left, and every other tab with it, the starting codes of the levels in that language too. These
// tests check the wiring, and find the buttons of a page in French by their French names; the
// texts of each language are checked by the tests of Vitest.
import type { Locator, Page } from '@playwright/test';
import {
	cursorOf,
	expect,
	expectCode,
	expectNoFlash,
	stateBoxOf,
	stateOf,
	test,
	titleScreen,
	writeCode
} from './test-support.ts';

/** The choice of the language on the title screen, named in the language of the page. */
function languageCodes(page: Page, name = 'Language') {
	return page.getByRole('group', { name });
}

/** The settings, open, named in the language of the page. */
function settingsPanel(page: Page, name = 'Settings') {
	return page.getByRole('dialog', { name });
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
		await expect(
			languageCodes(page, 'Langue').getByRole('button', { name: 'Français' })
		).toHaveAttribute('aria-pressed', 'true');
		expect(await savedLanguage(page)).toBeUndefined();
	});

	// The starting codes come in the language of the page, their comments alone translated.
	test('opens a level and the sandbox on their starting codes in French', async ({ page }) => {
		await page.goto('levels/1');
		await expect(page.getByRole('textbox', { name: 'Ton code' })).toBeVisible();
		await expectCode(
			page,
			'# Amène le robot sur le carré\n# Une ligne qui commence par # est un commentaire\u00a0: le robot l’ignore\nforward()\n'
		);
		await page.goto('sandbox');
		await expect(page.getByRole('textbox', { name: 'Ton code' })).toBeVisible();
		await expectCode(
			page,
			'# Essaie ce que tu veux ici\u00a0: il n’y a pas d’objectif.\n# Le manuel explique chaque commande\u00a0: Aide › Manuel, ou F1.\n'
		);
	});

	// The manual comes in the language of the page, section by section, each marked with the
	// language it is written in, for a screen reader, its examples too, whose button is the
	// interface. French translates every section, so that this test can't tell the language of a
	// section from the one of the page: the tests of the manual hold that a section not translated
	// yet is read in English (`manual.spec.ts`), and the backlog keeps testing its mark here again
	// once a language misses a section.
	test('opens the manual in French, each section and its examples marked in French', async ({
		page
	}) => {
		await page.goto('manual/loops');
		const sections = page.getByRole('navigation', { name: 'Sections du manuel' });
		await expect(page.getByRole('heading', { level: 1 })).toHaveText('5. Boucles');
		await expect(page.locator('article')).toHaveAttribute('lang', 'fr');
		await expect(sections.getByRole('link', { name: '5. Boucles' })).toHaveAttribute('lang', 'fr');
		const conventions = sections.getByRole('link', { name: '8. Conventions' });
		await expect(conventions).toHaveAttribute('lang', 'fr');

		await conventions.click();
		await expect(page.getByRole('heading', { level: 1 })).toHaveText('8. Conventions');
		await expect(page.locator('article')).toHaveAttribute('lang', 'fr');
		const languageOf = (element: Locator) => element.locator('xpath=ancestor-or-self::*[@lang][1]');
		const play = page.getByRole('button', { name: 'Exécuter l’exemple' }).first();
		await expect(languageOf(play)).toHaveAttribute('lang', 'fr');
		await expect(languageOf(page.locator('article pre').first())).toHaveAttribute('lang', 'fr');
	});

	// Its longest state passes the bar in the smallest window: it ends with …, and the rest of the
	// bar keeps its place and its size.
	test('cuts a state too long for the status bar, whole in the tip of the browser', async ({
		page
	}) => {
		const smallest = page.viewportSize();
		if (!smallest) throw new Error('The window of the tests has no size.');
		await page.goto('sandbox');
		// Comments run nothing: the program pauses at once, before its line 12.
		const code = page.getByRole('textbox', { name: 'Ton code' });
		await writeCode(page, `${'#\n'.repeat(11)}turn_left()`, code);
		await code.press('Control+End');
		const atRest = await cursorOf(page).boundingBox();
		await page.keyboard.press('F9');
		await page.keyboard.press('Control+Enter');
		const paused = 'En pause à la ligne 12 · point d’arrêt · Réinitialiser pour modifier';
		await expect(stateOf(page)).toHaveText(paused);
		await expect(stateBoxOf(page)).toHaveAttribute('title', paused);
		// The place of the cursor, on the right, has neither moved nor shrunk.
		expect(await cursorOf(page).boundingBox()).toEqual(atRest);

		// A key refused shows its reason, which holds, then the state comes back cut.
		await page.keyboard.type('x');
		await expect(stateOf(page)).toHaveText('Appuie sur Réinitialiser pour modifier ton code.');
		await expect(stateBoxOf(page)).not.toHaveAttribute('title');
		await expectNoFlash(page);
		await expect(stateOf(page)).toHaveText(paused);
		await expect(stateBoxOf(page)).toHaveAttribute('title', paused);

		// A wider window gives the code 768 pixels, where the state holds; back to the smallest
		// one, it is cut again.
		await page.setViewportSize({ width: 1536, height: 864 });
		await expect(stateBoxOf(page)).not.toHaveAttribute('title');
		await page.setViewportSize(smallest);
		await expect(stateBoxOf(page)).toHaveAttribute('title', paused);

		// Reset brings back a state that holds, without a tip.
		await page.keyboard.press('Control+Shift+Enter');
		await expect(stateOf(page)).toHaveText('Prêt');
		await expect(stateBoxOf(page)).not.toHaveAttribute('title');
	});

	test('keeps English once the learner has chosen it', async ({ page }) => {
		await page.goto('');
		await languageCodes(page, 'Langue').getByRole('button', { name: 'English' }).click();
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

		// The next screen opens as usual, in French, and so does the title screen after it.
		await page.getByRole('button', { name: 'Jouer' }).click();
		await expect(page).toHaveURL(/\/levels$/);
		await page.getByTitle('Écran titre').click();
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
			const settings = settingsPanel(page, 'Réglages');
			const french = settings.getByRole('radio', { name: 'Français' });
			await expect(french).toBeChecked();
			await expect(french).toBeFocused();

			// Closed, it gives the keyboard back to its button; opened again, to its cross, as usual.
			await page.keyboard.press('Escape');
			await expect(settings).toBeHidden();
			await expect(page.getByRole('button', { name: 'Réglages' })).toBeFocused();
			await page.getByRole('button', { name: 'Réglages' }).click();
			await expect(settings.getByRole('button', { name: 'Fermer' })).toBeFocused();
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
