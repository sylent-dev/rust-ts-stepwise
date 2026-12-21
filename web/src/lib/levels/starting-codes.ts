// The starting codes of the levels and of the sandbox in the language of the page (see Interface
// language in specs.md): the programs of `web/levels/`, their comments translated, in one file of
// the folder of each language but English, `locales/<language>/starting-codes.toml`, which the core
// reads and holds to the starting code of each level (`translate`). A file loads only in a page in
// its language, as the texts of the language do; a level or a language that it doesn't translate
// keeps the starting code of its file, in English.

import { loadCore, startingCodes, type StartingCodes } from '#lib/core/core.ts';
import { LANGUAGE, type Language } from '#lib/i18n.ts';

/** The files of the starting codes of the languages, each by its path, loaded when asked for. */
export type StartingCodeFiles = Readonly<Record<string, () => Promise<string>>>;

// For Vite, a pattern that starts with `/` starts at the root of `web/`, as for the levels.
const files: StartingCodeFiles = import.meta.glob<string>('/locales/*/starting-codes.toml', {
	query: '?raw',
	import: 'default'
});

/**
 * Reads the starting codes of `language` among `files`, once the core has loaded: nothing for a
 * language without its file, English among them. A file that can't load or that the core refuses
 * fails it, as a level file does, and the page says so.
 */
export async function readStartingCodes(
	language: string,
	files: StartingCodeFiles
): Promise<StartingCodes | undefined> {
	const file = files[`/locales/${language}/starting-codes.toml`];
	if (!file) return undefined;
	await loadCore();
	return startingCodes(await file());
}

/** The starting codes of `language` on the website: nothing for English. */
export function websiteStartingCodes(language: Language): Promise<StartingCodes | undefined> {
	return readStartingCodes(language, files);
}

/** The starting codes of the language of the page once read, or being read. */
let reading: Promise<StartingCodes | undefined> | undefined;

/** The starting codes of the language of the page: read once. */
export function loadStartingCodes(): Promise<StartingCodes | undefined> {
	reading ??= websiteStartingCodes(LANGUAGE);
	return reading;
}

/** The starting code of the level `name` among `codes`, if they translate it. */
export function levelTranslation(
	codes: StartingCodes | undefined,
	name: string
): string | undefined {
	return codes?.levels.find((level) => level.name === name)?.startingCode;
}

/**
 * Gives `level`, a level or the sandbox named `name`, its starting code `translation`, if there is
 * one. One that the core refuses, which changes a line of the code, is a mistake of the
 * translation, which the tests of the core find first: the level keeps the starting code of its
 * file, in English, and the console says which and why, for the developer.
 */
export function translated<Translatable extends { translate(code: string): void }>(
	level: Translatable,
	name: string,
	translation: string | undefined
): Translatable {
	if (translation === undefined) return level;
	try {
		level.translate(translation);
	} catch (error) {
		console.warn(`levels: the starting code of ${name} could not be translated`, error);
	}
	return level;
}
