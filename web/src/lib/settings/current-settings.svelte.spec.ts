// The settings in use, as a change of language reloads the page (see Interface language in
// specs.md): the language chosen shows at once, before the page leaves, and the last one chosen
// wins. The module reads the storage and the address of the browser as it loads: each test loads
// it again, in a browser made for it. Svelte loads again with it, so an effect written in this
// file wouldn't follow its state: `follow` loads again after it (test-support.svelte.ts).

import { afterEach, describe, expect, it, vi } from 'vitest';
import { memoryBackend } from '#lib/storage/test-support.ts';
import { LANGUAGE_CHANGE_KEY } from './language-change.ts';
import { SETTINGS_KEY } from './saved-settings.ts';

/** The address of the page, which a reload keeps. */
const ADDRESS = 'https://stepwise.example/levels';

interface Browser {
	/** The address of the page. */
	address?: string;
	/** Whether the browser refuses to save. */
	refuses?: boolean;
}

/**
 * Loads the settings in a page in English, with what its reloads asked (`reload` for the page
 * loaded again at its address, else the address that replaces it) and what it saved.
 */
async function openSettings({ address = ADDRESS, refuses = false }: Browser = {}) {
	vi.resetModules();
	const saved = memoryBackend();
	const tab = memoryBackend();
	const reloads: string[] = [];
	const refusing = {
		...saved,
		setItem: () => {
			throw new DOMException('The quota has been exceeded.', 'QuotaExceededError');
		}
	};
	vi.stubGlobal('window', { localStorage: refuses ? refusing : saved, sessionStorage: tab });
	vi.stubGlobal('location', {
		href: address,
		reload: () => reloads.push('reload'),
		replace: (replaced: string) => reloads.push(replaced)
	});
	// eslint-disable-next-line no-restricted-syntax -- the module reads the browser as it loads, so each test loads it again in its own; a file of the same folder, which the layout allows.
	const settings = await import('./current-settings.svelte.ts');
	// eslint-disable-next-line no-restricted-syntax -- loaded again after the settings, so that its effect follows them with the same Svelte; a file of the same folder.
	const { follow } = await import('./test-support.svelte.ts');
	return {
		...settings,
		follow,
		reloads,
		/** The language saved, if any. */
		get saved(): unknown {
			const held: unknown = JSON.parse(saved.held[SETTINGS_KEY] ?? '{}');
			return typeof held === 'object' && held !== null && 'language' in held
				? held.language
				: undefined;
		},
		/** Saves the settings as another tab does, in `language`. */
		saveInAnotherTab(language: string) {
			saved.held[SETTINGS_KEY] = JSON.stringify({ language, version: 1 });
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
		expect(opened.reloads).toEqual(['reload']);
	});

	it('shows a new language at once to what follows it, as the choices of the language do', async () => {
		const opened = await openSettings();
		const followed = opened.follow(() => opened.chosenLanguage());
		opened.chooseLanguage('fr', 'screen');
		followed.leave();
		expect(followed.seen).toEqual(['en', 'fr']);
	});

	// An address that only changes its anchor would scroll to it, without loading the page.
	it('loads the page again at its address, its anchor with it', async () => {
		const opened = await openSettings({ address: 'https://stepwise.example/manual/loops#repeat' });
		opened.chooseLanguage('fr', 'screen');
		expect(opened.reloads).toEqual(['reload']);
	});

	it('gives the language in the address of the page in a browser that refuses to save', async () => {
		const opened = await openSettings({ refuses: true });
		opened.chooseLanguage('fr', 'screen');
		expect(opened.reloads).toEqual([`${ADDRESS}?language=fr`]);
	});

	it('takes the last language chosen before the page leaves, the language of the page too', async () => {
		const opened = await openSettings();
		opened.chooseLanguage('fr', 'screen');
		opened.chooseLanguage('en', 'screen');
		expect(opened.chosenLanguage()).toBe('en');
		expect(opened.saved).toBe('en');
		expect(opened.reloads).toEqual(['reload', 'reload']);
	});

	it('starts the reload again for the language chosen again, which the learner may have stopped', async () => {
		const opened = await openSettings();
		opened.chooseLanguage('fr', 'screen');
		opened.chooseLanguage('fr', 'screen');
		expect(opened.chosenLanguage()).toBe('fr');
		expect(opened.reloads).toEqual(['reload', 'reload']);
	});
});

describe('followSavedSettings', () => {
	it('reloads the page in the language that another tab chose, the screen as it was', async () => {
		const opened = await openSettings();
		opened.saveInAnotherTab('fr');
		opened.followSavedSettings();
		expect(opened.chosenLanguage()).toBe('fr');
		expect(opened.mark).toBe('screen');
		expect(opened.reloads).toEqual(['reload']);
	});

	it('does nothing while another tab keeps the language of the page', async () => {
		const opened = await openSettings();
		opened.saveInAnotherTab('en');
		opened.followSavedSettings();
		expect(opened.reloads).toEqual([]);
	});

	it('keeps its reload and its mark as the language that it leaves for is saved', async () => {
		const opened = await openSettings();
		opened.chooseLanguage('fr', 'settings');
		opened.followSavedSettings();
		expect(opened.reloads).toEqual(['reload']);
		expect(opened.mark).toBe('settings');
	});
});
