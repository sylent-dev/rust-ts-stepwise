// The settings in use (see Settings in specs.md): read from the browser when the application
// starts, then saved at each change, without a button to save. A new language reloads the page,
// which reads its texts as it opens.

import { LANGUAGE, type Language } from '#lib/i18n.ts';
import { saving, store, tabStorage } from '#lib/storage/browser-store.svelte.ts';
import {
	markLanguageChange,
	reloadAddress,
	takeLanguageChange,
	type LanguageChange
} from './language-change.ts';
import { loadSettings, saveSettings } from './saved-settings.ts';
import type { Settings, Theme } from './settings.ts';

const current: Settings = $state(loadSettings(store));

/**
 * What the page reloaded for, when it reloaded for a new language: read once, as the application
 * starts, and forgotten at the first move to another screen, so that it speaks of the screen that
 * the reload shows alone.
 */
let languageChange = takeLanguageChange(tabStorage());

/** The language that the page is reloading in, once chosen, until the page leaves. */
let leavingFor: Language | undefined = $state();

/** The settings in use. They change through the functions of this module, which save them. */
export const settings: Readonly<Settings> = current;

/**
 * The change of language that the page has just reloaded for, if any: the screen shows as it was
 * left, its settings open again when they were open (see Interface language in specs.md).
 */
export function reloadedFor(): LanguageChange | undefined {
	return languageChange;
}

/**
 * The language chosen: the one of the page, or the one that it is reloading in, which the choices
 * of the language show at once, rather than once the page has left.
 */
export function chosenLanguage(): Language {
	return leavingFor ?? LANGUAGE;
}

/** The learner moves to another screen: the change of language is no longer about it. */
export function forgetLanguageChange(): void {
	languageChange = undefined;
}

/**
 * Reloads the page in `language`, the screen found as it was left, as `change` says. A browser
 * that refused to save the language gets it in the address.
 */
function reloadIn(language: Language, change: LanguageChange): void {
	leavingFor = language;
	markLanguageChange(tabStorage(), change);
	const address = reloadAddress(location.href, saving.refused ? language : undefined);
	if (address === location.href) location.reload();
	else location.replace(address);
}

/**
 * Chooses the language of the interface: it is saved, then the page reloads in it, the screen as
 * it was left, `change` saying whether the settings were open over it. The language of the page
 * changes nothing while the page stays; once it leaves, the last language chosen wins, and the
 * same one chosen again starts its reload again, which the learner may have stopped.
 */
export function chooseLanguage(language: Language, change: LanguageChange): void {
	if (leavingFor === undefined && language === LANGUAGE) return;
	current.language = language;
	saveSettings(store, current);
	reloadIn(language, change);
}

/** Chooses a theme: it applies at once and is saved. */
export function chooseTheme(theme: Theme): void {
	current.theme = theme;
	saveSettings(store, current);
}

/**
 * Chooses a speed, in steps per second, one of the list (`SPEEDS` in run/pace.ts): a program
 * that runs follows it at its next frame, and it is saved.
 */
export function chooseSpeed(speed: number): void {
	current.speed = speed;
	saveSettings(store, current);
}

/**
 * Turns the sounds of a run on or off: it applies at once, to a program that runs too, and is
 * saved. The panel plays the sound of a success as they are turned on.
 */
export function chooseSounds(on: boolean): void {
	current.sounds = on;
	saveSettings(store, current);
}

/**
 * Turns the music on or off, and it is saved: the layout of the page follows the setting, the
 * track of the screen fading in, or what plays fading out.
 */
export function chooseMusic(on: boolean): void {
	current.music = on;
	saveSettings(store, current);
}

/**
 * Takes the settings as the browser holds them now: another tab has just saved them. A language
 * chosen there reloads this page in it too, as a setting applies in every tab.
 */
export function followSavedSettings(): void {
	Object.assign(current, loadSettings(store));
	if (current.language !== undefined && current.language !== chosenLanguage()) {
		reloadIn(current.language, 'screen');
	}
}
