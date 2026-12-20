// A change of language (see Interface language in specs.md): the page reloads in the language
// chosen, since it reads its texts once, as it opens (i18n.ts). The learner then finds the screen
// as they left it: the tab remembers, for the time of the reload, whether the settings were open
// over it. Nothing here touches the page: current-settings.svelte.ts reloads it.

import type { Language } from '#lib/i18n.ts';
import type { Backend } from '#lib/storage/store.ts';

/**
 * What the screen showed as the page reloaded for a new language: the screen alone, or the
 * settings open over it, which open again.
 */
export type LanguageChange = 'screen' | 'settings';

/** The key of the storage of the tab that holds the change, for the time of the reload. */
export const LANGUAGE_CHANGE_KEY = 'stepwise.language-change';

/**
 * The parameter of the address that gives the page the language that the browser refused to
 * save: the script of `src/app.html` reads it before the settings.
 */
export const LANGUAGE_PARAMETER = 'language';

/**
 * The address that the page reloads at, from `address`: with the language `unsaved`, which the
 * browser refused to save, or without a language, which the settings then give.
 */
export function reloadAddress(address: string, unsaved: Language | undefined): string {
	const url = new URL(address);
	if (unsaved === undefined) url.searchParams.delete(LANGUAGE_PARAMETER);
	else url.searchParams.set(LANGUAGE_PARAMETER, unsaved);
	return url.href;
}

/**
 * Writes the change in the storage of the tab, before the page reloads. A tab that refuses it
 * forgets it: the screen then opens as at any reload.
 */
export function markLanguageChange(storage: Backend | undefined, change: LanguageChange): void {
	try {
		storage?.setItem(LANGUAGE_CHANGE_KEY, change);
	} catch {
		// Nothing to remember it by: the reload shows the screen as it opens.
	}
}

/**
 * The change that the page reloaded for, taken out of the storage of the tab, so that a reload
 * of the learner's own shows the screen as it opens; nothing when the page didn't reload for a
 * new language.
 */
export function takeLanguageChange(storage: Backend | undefined): LanguageChange | undefined {
	try {
		const change = storage?.getItem(LANGUAGE_CHANGE_KEY);
		storage?.removeItem(LANGUAGE_CHANGE_KEY);
		return change === 'screen' || change === 'settings' ? change : undefined;
	} catch {
		return undefined;
	}
}
