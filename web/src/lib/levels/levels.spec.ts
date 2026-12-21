import { describe, expect, it } from 'vitest';
import { chapters, Level, Sandbox } from '#lib/core/core.ts';
import { levelFile, loadTestCore } from '#lib/core/test-support.ts';
import { createBundle, filesOf, formatMessage, type Language, LANGUAGES } from '#lib/i18n.ts';
import { isNewCommand, NEW_COMMAND_NAMES } from '#lib/level-screen/new-commands.ts';
import { type Drawing, wrongMarks } from '#lib/shell/test-support.ts';
import {
	CHAPTER_PARTS,
	chapterMessage,
	type ChapterPart,
	CHAPTERS,
	inChapters,
	LEVEL_FILE_NAMES,
	LEVEL_PARTS,
	type LevelPart,
	levelAt,
	levelMessage,
	levelNames,
	listLevels,
	loadLevels,
	OPTIONAL_LEVEL_PARTS,
	readLevels,
	sandboxFile,
	sandboxIn,
	type LevelFiles
} from './levels.ts';
import { SANDBOX } from './sandbox.ts';
import { levelTranslation, translated, websiteStartingCodes } from './starting-codes.ts';
import { linesTooLong } from './test-support.ts';

loadTestCore();

/** A folder of levels whose files hold their own path. */
function folder(...paths: string[]): LevelFiles {
	return Object.fromEntries(paths.map((path) => [path, () => Promise.resolve(path)]));
}

/** Two chapters of the tests, by the stable names of their levels. */
const TWO_CHAPTERS = [
	{ name: 'first-steps', levels: ['turn-left', 'forward'] },
	{ name: 'repeat', levels: ['again'] }
];

describe('listLevels', () => {
	const files = folder('/levels/forward.toml', '/levels/again.toml', '/levels/turn-left.toml');

	it('numbers the levels from 1 in the order of the chapters, across them', () => {
		const found = listLevels(files, TWO_CHAPTERS);
		expect(found.map(({ number, name, chapter }) => [number, name, chapter])).toEqual([
			[1, 'turn-left', 'first-steps'],
			[2, 'forward', 'first-steps'],
			[3, 'again', 'repeat']
		]);
	});

	it('keeps the way to read the file of each level', async () => {
		const found = listLevels(files, TWO_CHAPTERS);
		expect(await found[1]?.file()).toBe('/levels/forward.toml');
	});

	it('gives a level listed without a file a file that fails to load', async () => {
		const found = listLevels(folder('/levels/forward.toml'), [
			{ name: 'first-steps', levels: ['forward', 'lost'] }
		]);
		expect(found.map(({ number, name }) => [number, name])).toEqual([
			[1, 'forward'],
			[2, 'lost']
		]);
		await expect(found[1]?.file()).rejects.toThrow('lost.toml');
	});

	it('gives no number to a file that no chapter lists', () => {
		const found = listLevels(files, [{ name: 'repeat', levels: ['again'] }]);
		expect(found.map(({ name }) => name)).toEqual(['again']);
	});
});

describe('levelNames', () => {
	it('names the levels of a folder after their files, without the sandbox and the chapters', () => {
		const names = levelNames(
			folder(
				'/levels/turn.toml',
				`/levels/${SANDBOX}.toml`,
				`/levels/${CHAPTERS}.toml`,
				'/levels/forward.toml'
			)
		);
		expect(names).toEqual(['forward', 'turn']);
	});
});

describe('readLevels', () => {
	it('lists the levels in the order of the file of the chapters, which the core reads', async () => {
		const files = {
			...folder('/levels/forward.toml', '/levels/again.toml', '/levels/turn-left.toml'),
			'/levels/chapters.toml': () =>
				Promise.resolve(
					"version = 1\n[[chapters]]\nname = 'repeat'\nlevels = ['again', 'forward']\n"
				)
		};
		const found = await readLevels(files);
		expect(found.map(({ number, name }) => [number, name])).toEqual([
			[1, 'again'],
			[2, 'forward']
		]);
	});

	it('fails without the file of the chapters', async () => {
		await expect(readLevels(folder('/levels/forward.toml'))).rejects.toThrow('chapters.toml');
	});
});

describe('inChapters', () => {
	it('groups the levels by their chapters, each in its order', () => {
		const files = folder('/levels/forward.toml', '/levels/again.toml', '/levels/turn-left.toml');
		const grouped = inChapters(listLevels(files, TWO_CHAPTERS));
		expect(grouped.map(({ chapter, levels }) => [chapter, levels.map(({ name }) => name)])).toEqual(
			[
				['first-steps', ['turn-left', 'forward']],
				['repeat', ['again']]
			]
		);
	});

	it('gives no chapter without a level', () => {
		expect(inChapters([])).toEqual([]);
	});
});

describe('levelAt', () => {
	const found = listLevels(folder('/levels/forward.toml', '/levels/turn-left.toml'), [
		{ name: 'first-steps', levels: ['forward', 'turn-left'] }
	]);

	it('gives the level of a number', () => {
		expect(levelAt(found, '1')?.name).toBe('forward');
		expect(levelAt(found, '2')?.name).toBe('turn-left');
	});

	it('gives nothing for a number without level', () => {
		expect(levelAt(found, '0')).toBeUndefined();
		expect(levelAt(found, '3')).toBeUndefined();
		expect(levelAt(found, '99999999999999999999')).toBeUndefined();
	});

	it('gives nothing for a number written another way: a level has one address', () => {
		for (const number of ['01', '1.0', '1e0', '0x1', '0b1', '+1', '-1', ' 1', '1 ', 'one', '']) {
			expect(levelAt(found, number), `"${number}"`).toBeUndefined();
		}
	});
});

describe('sandboxIn', () => {
	it('gives the way to read the file of the sandbox, among those of the levels', async () => {
		const file = sandboxIn(
			folder('/levels/forward.toml', '/levels/sandbox.toml', '/levels/turn.toml')
		);
		expect(await file()).toBe('/levels/sandbox.toml');
	});

	it('fails to read it in a folder without it', async () => {
		await expect(sandboxIn(folder('/levels/forward.toml'))()).rejects.toThrow(`${SANDBOX}.toml`);
	});
});

describe('the levels of the website', () => {
	// A wrong path of the folder would list no file, without an error.
	it('lists every level file once, in the order of the chapters', async () => {
		expect(LEVEL_FILE_NAMES.length).toBeGreaterThan(0);
		const names = (await loadLevels()).map(({ name }) => name).sort();
		expect(names).toEqual([...LEVEL_FILE_NAMES]);
	});

	// What the folder gives is the text of each file, not its address: the core reads it. The
	// content of a level file is checked by the tests of the core.
	it.each(LEVEL_FILE_NAMES)('%s reaches the core as the text of its file', async (name) => {
		const level = (await loadLevels()).find((entry) => entry.name === name);
		using read = new Level((await level?.file()) ?? '');
		expect(read.maps().length).toBeGreaterThan(0);
	});

	// The core checks the form of their names alone: the interface knows them.
	it.each(LEVEL_FILE_NAMES)('%s brings only commands that the column New knows', async (name) => {
		const level = (await loadLevels()).find((entry) => entry.name === name);
		using read = new Level((await level?.file()) ?? '');
		expect(read.newCommands().filter((command) => !isNewCommand(command))).toEqual([]);
	});

	// Both ways: no name of the list is dead, and the test above holds levels that bring commands.
	it('brings every command that the column New knows, in some level', async () => {
		const brought = new Set(
			(
				await Promise.all(
					(await loadLevels()).map(async ({ file }) => {
						using read = new Level(await file());
						return read.newCommands();
					})
				)
			).flat()
		);
		expect(NEW_COMMAND_NAMES.filter((name) => !brought.has(name))).toEqual([]);
	});

	it.each(LEVEL_FILE_NAMES)(
		'%s starts with no line that the editor finds too long',
		async (name) => {
			const level = (await loadLevels()).find((entry) => entry.name === name);
			using read = new Level((await level?.file()) ?? '');
			expect(linesTooLong(read.startingCode())).toEqual([]);
		}
	);
});

/** The level `name` of the website, its starting code in `language`, as its screen opens it. */
async function levelIn(language: Language, name: string): Promise<Level> {
	const level = (await loadLevels()).find((entry) => entry.name === name);
	const translation = levelTranslation(await websiteStartingCodes(language), name);
	return translated(new Level((await level?.file()) ?? ''), name, translation);
}

/**
 * The functions that a starting code asks for, as its comments write them, in any language: the
 * calls that a comment writes, `walk(distance)` in `# Write the function walk(distance) above
 * these lines`.
 */
function functionsAskedFor(code: string): string[] {
	return code
		.split('\n')
		.filter((line) => line.trimStart().startsWith('#'))
		.flatMap((line) => [...line.matchAll(/[a-z_][a-z0-9_]*\([^)]*\)/g)].map(([call]) => call));
}

/** A text without its code, what is between backticks: the words of the text alone. */
function proseOf(text: string): string {
	return text.replaceAll(/`[^`]*`/g, '');
}

/**
 * How the screen draws each part of a level and of a chapter (see `locales/en/levels.ftl`): a
 * title as it is written, the goal and the hint of a level with their marks, in the bubble of the
 * goal. A new part is refused until it is placed.
 */
const LEVEL_DRAWINGS = { title: 'plain', goal: 'marks', hint: 'marks' } satisfies Record<
	LevelPart,
	Drawing
>;
const CHAPTER_DRAWINGS = { title: 'plain' } satisfies Record<ChapterPart, Drawing>;

/** The Fluent files of every language, each by its path. */
const localeFiles = import.meta.glob<string>('/locales/*/*.ftl', {
	query: '?raw',
	import: 'default',
	eager: true
});

// In each language: a translation draws its texts as English does.
describe.each(LANGUAGES)('the texts of the levels of the website in %s', (language) => {
	const { bundle } = createBundle(language, filesOf(language, localeFiles));
	const chapterNames = chapters(levelFile(CHAPTERS)).map(({ name }) => name);
	/** The messages that every level and every chapter has. */
	const required = [
		...LEVEL_FILE_NAMES.flatMap((name) => LEVEL_PARTS.map((part) => levelMessage(name, part))),
		...chapterNames.flatMap((name) => CHAPTER_PARTS.map((part) => chapterMessage(name, part)))
	];
	const parts = [
		...LEVEL_FILE_NAMES.flatMap((name) =>
			[...LEVEL_PARTS, ...OPTIONAL_LEVEL_PARTS].map((part) => ({
				id: levelMessage(name, part),
				drawing: LEVEL_DRAWINGS[part]
			}))
		),
		...chapterNames.flatMap((name) =>
			CHAPTER_PARTS.map((part) => ({
				id: chapterMessage(name, part),
				drawing: CHAPTER_DRAWINGS[part]
			}))
		)
	];
	// A part that a level leaves out has no message.
	const texts = parts.flatMap(({ id, drawing }) =>
		bundle.hasMessage(id) ? [{ id, text: formatMessage([bundle], id), drawing }] : []
	);

	// Without these texts, the test below would hold none of them, and pass.
	it('reads every part that a level or a chapter always has', () => {
		expect(LEVEL_FILE_NAMES.length).toBeGreaterThan(0);
		expect(required.filter((id) => !texts.some((text) => text.id === id))).toEqual([]);
	});

	it.each(texts)('$id closes each of its marks and holds no HTML', ({ text, drawing }) => {
		expect(wrongMarks(text, drawing)).toBe(undefined);
	});

	// The goal and the comment of the starting code are read on the same screen: one name each.
	it.each(LEVEL_FILE_NAMES)(
		'%s names in its goal each function that its starting code asks for, as it writes it',
		async (name) => {
			using read = await levelIn(language, name);
			const goal = texts.find(({ id }) => id === levelMessage(name, 'goal'))?.text ?? '';
			const missing = functionsAskedFor(read.startingCode()).filter(
				(call) => !goal.includes(`\`${call}\``)
			);
			expect(missing).toEqual([]);
		}
	);

	// Without a function asked for, the test above would hold nothing, and pass: a level with
	// locked lines locks the calls of the functions to write, which its comment names.
	it('asks for a function in the comment of each level with locked lines', async () => {
		const locked: string[] = [];
		const silent: string[] = [];
		for (const name of LEVEL_FILE_NAMES) {
			using read = await levelIn(language, name);
			if (read.lockedCode() === undefined) continue;
			locked.push(name);
			if (functionsAskedFor(read.startingCode()).length === 0) silent.push(name);
		}
		expect(locked.length).toBeGreaterThan(0);
		expect(silent).toEqual([]);
	});

	// The code of a level is the same in every language, its locked lines too, which call the
	// functions to write: a translation asks for the functions that English asks for, each
	// written as English writes it, none left out.
	it.each(LEVEL_FILE_NAMES)('%s asks for the functions that English asks for', async (name) => {
		using english = await levelIn('en', name);
		using read = await levelIn(language, name);
		expect(functionsAskedFor(read.startingCode())).toEqual(
			functionsAskedFor(english.startingCode())
		);
	});

	// The code between backticks keeps the straight one of the keyboard (`print("it's")`).
	it.each(texts)('$id writes its apostrophes as ’', ({ text }) => {
		expect(proseOf(text)).not.toContain("'");
	});
});

describe('the sandbox of the website', () => {
	// A wrong path of the folder would give no file, and the sandbox a page that can't load.
	it('reaches the core as the text of its file', async () => {
		using read = new Sandbox(await sandboxFile());
		expect(read.world().width).toBeGreaterThan(0);
	});

	it('starts with no line that the editor finds too long', async () => {
		using read = new Sandbox(await sandboxFile());
		expect(linesTooLong(read.startingCode())).toEqual([]);
	});
});
