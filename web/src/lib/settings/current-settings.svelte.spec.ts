// The settings in use, as a change of language reloads the page (see Interface language in
// specs.md): the language chosen shows at once, before the page leaves, and the last one chosen
// wins. The module reads the storage and the address of the browser as it loads: each test loads
// it again, in a browser made for it.

import { afterEach, describe, expect, it, vi } from 'vitest';
import { memoryBackend } from '#lib/storage/test-support.ts';
import { LANGUAGE_CHANGE_KEY } from './language-change.ts';
import { SETTINGS_KEY } from './saved-settings.ts';

/** The address of the page, which a reload keeps. */
const ADDRESS = 'https://stepwise.example/levels';

/** Loads the settings in a page in English, with what its reloads asked and what it saved. */
async function openSettings() {
	vi.resetModules();
	const saved = memoryBackend();
	const tab = memoryBackend();
	const reloads: string[] = [];
	vi.stubGlobal('window', { localStorage: saved, sessionStorage: tab });
	vi.stubGlobal('location', {
		href: ADDRESS,
		reload: () => reloads.push(ADDRESS),
		replace: (address: string) => reloads.push(address)
	});
	// eslint-disable-next-line no-restricted-syntax -- the module reads the browser as it loads, so each test loads it again in its own; a file of the same folder, which the layout allows.
	const settings = await import('./current-settings.svelte.ts');
	return {
		...settings,
		reloads,
		/** The language saved, if any. */
		get saved(): unknown {
			const settings: unknown = JSON.parse(saved.held[SETTINGS_KEY] ?? '{}');
			return typeof settings === 'object' && settings !== null && 'language' in settings
				? settings.language
				: undefined;
		},
		/** What the page told the next one, which reloads. */
		get mark() {
			return tab.held[LANGUAGE_CHANGE_KEY];
		}
	};
}

afterEach(() => {
	vi.unstubAllGlobals();
});

describe('chooseLanguage', () => {
	it('does nothing for the language of the page', async () => {
		const opened = await openSettings();
		opened.chooseLanguage('en', 'screen');
		expect(opened.chosenLanguage()).toBe('en');
		expect(opened.reloads).toEqual([]);
		expect(opened.saved).toBeUndefined();
	});

	it('shows a new language at once, saves it, then reloads the page in it', async () => {
		const opened = await openSettings();
		opened.chooseLanguage('fr', 'settings');
		expect(opened.chosenLanguage()).toBe('fr');
		expect(opened.saved).toBe('fr');
		expect(opened.mark).toBe('settings');
		expect(opened.reloads).toEqual([ADDRESS]);
	});

	it('reloads once for a language chosen twice before the page leaves', async () => {
		const opened = await openSettings();
		opened.chooseLanguage('fr', 'screen');
		opened.chooseLanguage('fr', 'screen');
		expect(opened.reloads).toEqual([ADDRESS]);
	});

	it('takes the last language chosen before the page leaves, the language of the page too', async () => {
		const opened = await openSettings();
		opened.chooseLanguage('fr', 'screen');
		opened.chooseLanguage('en', 'screen');
		expect(opened.chosenLanguage()).toBe('en');
		expect(opened.saved).toBe('en');
		expect(opened.reloads).toEqual([ADDRESS, ADDRESS]);
	});
});
