import { describe, expect, it, vi } from 'vitest';
import { Level, Sandbox, chapters } from '#lib/core/core.ts';
import { corridor, levelFile, levelOf, loadTestCore } from '#lib/core/test-support.ts';
import { LANGUAGES } from '#lib/i18n.ts';
import { CHAPTERS, LEVEL_FILE_NAMES, sandboxFile } from './levels.ts';
import {
	levelTranslation,
	readStartingCodes,
	translated,
	websiteStartingCodes,
	type StartingCodeFiles
} from './starting-codes.ts';
import { levelsStillInEnglish, linesTooLong } from './test-support.ts';

loadTestCore();

/** A level of one map, which starts with `code`. */
function levelStarting(code: string): string {
	return levelOf(corridor('...', '\n[maps.goals]\nrobot_at = [2, 0]\n')).replace(
		"starting_code = ''",
		`starting_code = '''\n${code}'''`
	);
}

/** A folder of files of starting codes, each of these texts by its path. */
function folder(texts: Record<string, string>): StartingCodeFiles {
	return Object.fromEntries(
		Object.entries(texts).map(([path, text]) => [path, () => Promise.resolve(text)])
	);
}

const FRENCH = `version = 1

[[levels]]
name = "walk"
starting_code = '''
# Avance jusqu’au carré
forward()
'''

[sandbox]
starting_code = '''
# Essaie tout ici.
'''
`;

describe('readStartingCodes', () => {
	it('reads the file of a language, its levels by their names', async () => {
		const codes = await readStartingCodes(
			'fr',
			folder({ '/locales/fr/starting-codes.toml': FRENCH })
		);
		expect(levelTranslation(codes, 'walk')).toBe('# Avance jusqu’au carré\nforward()\n');
		expect(levelTranslation(codes, 'run')).toBe(undefined);
		expect(codes?.sandbox).toBe('# Essaie tout ici.\n');
	});

	it('reads nothing for a language without its file, English among them', async () => {
		const files = folder({ '/locales/fr/starting-codes.toml': FRENCH });
		expect(await readStartingCodes('en', files)).toBe(undefined);
		expect(levelTranslation(await readStartingCodes('de', files), 'walk')).toBe(undefined);
	});

	it('fails for a file that the core refuses', async () => {
		await expect(
			readStartingCodes('fr', folder({ '/locales/fr/starting-codes.toml': 'version = 2\n' }))
		).rejects.toThrow('version 2');
	});
});

describe('translated', () => {
	const ENGLISH = '# Walk to the square\nforward()\n';

	it('gives a level its starting code in the language', () => {
		using level = translated(new Level(levelStarting(ENGLISH)), '# Avance\nforward()\n');
		expect(level.startingCode()).toBe('# Avance\nforward()\n');
	});

	it('leaves the starting code of the file without a translation', () => {
		using level = translated(new Level(levelStarting(ENGLISH)), undefined);
		expect(level.startingCode()).toBe(ENGLISH);
	});

	// A mistake of the translation, which the tests of the core find first: English is still a
	// program that the level can start with.
	it('keeps the starting code of the file when the core refuses the translation', () => {
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
		using level = translated(new Level(levelStarting(ENGLISH)), '# Avance\nforward()\nforward()\n');
		expect(level.startingCode()).toBe(ENGLISH);
		expect(warn).toHaveBeenCalledOnce();
		warn.mockRestore();
	});
});

// Which levels a language translates: the tests of the core hold that each translation keeps the
// lines of its level, in the order of the game (crates/core/tests/levels/translations.rs).
describe.each(LANGUAGES.filter((language) => language !== 'en'))(
	'the starting codes of the website in %s',
	(language) => {
		const order = chapters(levelFile(CHAPTERS)).flatMap(({ levels }) => levels);

		it('translate every level but those of the chapters still in English, and the sandbox', async () => {
			const codes = await websiteStartingCodes(language);
			const stillInEnglish = levelsStillInEnglish(language);
			expect(codes?.levels.map(({ name }) => name)).toEqual(
				order.filter((name) => !stillInEnglish.includes(name))
			);
			expect(codes?.sandbox).not.toBe(undefined);
		});

		it.each(LEVEL_FILE_NAMES)(
			'%s starts with no line that the editor finds too long',
			async (name) => {
				const translation = levelTranslation(await websiteStartingCodes(language), name);
				expect(linesTooLong(translation ?? '')).toEqual([]);
			}
		);

		it('start the sandbox with no line that the editor finds too long', async () => {
			using sandbox = translated(
				new Sandbox(await sandboxFile()),
				(await websiteStartingCodes(language))?.sandbox
			);
			expect(linesTooLong(sandbox.startingCode())).toEqual([]);
		});
	}
);
