// The settings (see Settings in specs.md): what the learner chooses for the whole application,
// not for a level. A setting arrives with the step that codes it. Nothing here knows how they are
// saved (saved-settings.ts).

import type { Language } from '#lib/i18n.ts';
import { NORMAL_SPEED } from '#lib/run/pace.ts';

/** The themes, each by the name the page takes (`data-theme`, see lib/styles/colors.css). */
export const THEMES = ['day-desk', 'night-desk'] as const;

/** A theme of the interface. The map keeps the same look in both. */
export type Theme = (typeof THEMES)[number];

/** Whether a value is the name of a theme. */
export function isTheme(value: unknown): value is Theme {
	return THEMES.some((theme) => theme === value);
}

/** The name of the message that holds the name of a theme: `theme-night-desk`. */
export function themeMessage(theme: Theme): string {
	return `theme-${theme}`;
}

/** The settings of the application. */
export interface Settings {
	/**
	 * The language of the interface, once the learner has chosen it: until then, nothing, and the
	 * page speaks the one of the browser (see Interface language in specs.md). A change reloads
	 * the page, which takes its language as it opens (`LANGUAGE` in i18n.ts).
	 */
	language: Language | undefined;
	theme: Theme;
	/**
	 * The speed of a program, in steps per second, one of the list (`SPEEDS` in run/pace.ts):
	 * `Infinity` for **Instant**. The panel of the settings doesn't show it: the menu **Run** and
	 * the status bar of a level choose it (see Running a program in specs.md).
	 */
	speed: number;
	/** Whether a run plays its sounds (see Sounds in specs.md). */
	sounds: boolean;
	/** Whether a track plays behind the screen (see Music in specs.md), apart from the sounds. */
	music: boolean;
}

/**
 * The settings of a first visit: the language of the browser, Day Desk, so that a whole class
 * sees the same screen, the normal speed, and neither sound nor music, so that a classroom stays
 * quiet.
 */
export const DEFAULT_SETTINGS: Readonly<Settings> = {
	language: undefined,
	theme: 'day-desk',
	speed: NORMAL_SPEED,
	sounds: false,
	music: false
};

/** The two values of **Sounds**, as its segments show them, from left to right. */
export const SOUNDS = ['off', 'on'] as const;

/** A value of **Sounds**, as its segments show it. */
export type SoundsValue = (typeof SOUNDS)[number];

/** The name of the message that holds a value of **Sounds**: `sounds-on`. */
export function soundsMessage(value: SoundsValue): string {
	return `sounds-${value}`;
}

/** The two values of **Music**, as its segments show them, from left to right. */
export const MUSIC = ['off', 'on'] as const;

/** A value of **Music**, as its segments show it. */
export type MusicValue = (typeof MUSIC)[number];

/**
 * The name of the message that holds a value of **Music**: `music-on`. Its own, beside those of
 * **Sounds**, since a language may say it otherwise (in French, *la musique* is feminine).
 */
export function musicMessage(value: MusicValue): string {
	return `music-${value}`;
}
