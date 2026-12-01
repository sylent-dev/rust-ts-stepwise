import { Text } from '@codemirror/state';
import { describe, expect, it } from 'vitest';
import { chapters, Level, Sandbox } from '#lib/core/core.ts';
import { levelFile, loadTestCore } from '#lib/core/test-support.ts';
import { underlinesOf } from '#lib/editor/checks.ts';
import { explainByCode } from '#lib/editor/test-support.ts';
import { findMessage } from '#lib/i18n.ts';
import {
	CHAPTER_PARTS,
	chapterMessage,
	CHAPTERS,
	inChapters,
	LEVEL_FILE_NAMES,
	LEVEL_PARTS,
	levelAt,
	levelMessage,
	levelNames,
	listLevels,
	loadLevels,
	OPTIONAL_LEVEL_PARTS,
	readLevels,
	SANDBOX,
	sandboxFile,
	sandboxIn,
	type LevelFiles
} from './levels.ts';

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

/**
 * The lines of a starting code that the editor underlines as too long: a level never asks the
 * learner for what the editor advises against.
 */
function linesTooLong(code: string): string[] {
	const document = Text.of(code.split('\n'));
	return underlinesOf(document, explainByCode)
		.filter(({ kind }) => kind === 'long-line')
		.map(({ from }) => document.lineAt(from).text);
}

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

	it.each(LEVEL_FILE_NAMES)(
		'%s starts with no line that the editor finds too long',
		async (name) => {
			const level = (await loadLevels()).find((entry) => entry.name === name);
			using read = new Level((await level?.file()) ?? '');
			expect(linesTooLong(read.startingCode())).toEqual([]);
		}
	);
});

/** A text without its code, what is between backticks: the words of the text alone. */
function proseOf(text: string): string {
	return text.replaceAll(/`[^`]*`/g, '');
}

/**
 * What is wrong with the marks of a text of a level or a chapter, nothing when they are right:
 * its code between backticks, its names between double asterisks, its shortcuts between double
 * brackets by the name of their row, and no HTML (see `locales/en/levels.ftl`). Whether a row
 * has that name is held by the tests of the panel (`level-screen/level-shortcuts.spec.ts`).
 */
function wrongMarks(text: string): string | undefined {
	// Before the code is taken out, which takes an empty pair of backticks with it.
	if (text.includes('``')) return 'an empty mark';
	const prose = proseOf(text);
	if (prose.includes('****') || prose.includes('[[]]')) return 'an empty mark';
	if (prose.includes('`')) return 'a backtick left open';
	if (prose.split('**').length % 2 === 0) return 'double asterisks left open';
	if (prose.replaceAll('**', '').includes('*')) return 'an asterisk alone, outside the code';
	const shortcuts = [...prose.matchAll(/\[\[([^\]]*)\]\]/g)].map(([, row]) => row ?? '');
	if (shortcuts.some((row) => !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(row)))
		return 'a shortcut named otherwise than a row';
	if (/\[\[|\]\]/.test(prose.replaceAll(/\[\[[^\]]*\]\]/g, ''))) return 'double brackets left open';
	if (/<\/?[a-z]/i.test(prose)) return 'HTML';
	return undefined;
}

describe('wrongMarks', () => {
	it('finds nothing wrong with code, names and shortcuts that are closed', () => {
		expect(wrongMarks('Press **Run**: `forward()` moves it, `*` multiplies, `a > b` too.')).toBe(
			undefined
		);
		expect(wrongMarks('[[move-line-up]] moves the line, `a[[0]]` is code.')).toBe(undefined);
		expect(wrongMarks('Press **Run**: `a ****` is code, not a mark.')).toBe(undefined);
	});

	it.each([
		['Each line `forward() moves it.', 'a backtick left open'],
		['Press **Run to start.', 'double asterisks left open'],
		['Press *Run* to start.', 'an asterisk alone, outside the code'],
		['Each line `` moves it.', 'an empty mark'],
		['Press **** to start.', 'an empty mark'],
		['Press [[]] to start.', 'an empty mark'],
		['Press [[move-line-up to start.', 'double brackets left open'],
		['Press move-line-up]] to start.', 'double brackets left open'],
		['Press [[Move line up]] to start.', 'a shortcut named otherwise than a row'],
		['Each line <code>forward()</code> moves it.', 'HTML']
	])('finds what is wrong in %j', (text, wrong) => {
		expect(wrongMarks(text)).toBe(wrong);
	});
});

describe('the texts of the levels of the website', () => {
	/** The messages that every level and every chapter has. */
	const required = [
		...LEVEL_FILE_NAMES.flatMap((name) => LEVEL_PARTS.map((part) => levelMessage(name, part))),
		...chapters(levelFile(CHAPTERS)).flatMap(({ name }) =>
			CHAPTER_PARTS.map((part) => chapterMessage(name, part))
		)
	];
	const ids = [
		...required,
		...LEVEL_FILE_NAMES.flatMap((name) =>
			OPTIONAL_LEVEL_PARTS.map((part) => levelMessage(name, part))
		)
	];
	// A part that a level leaves out has no message.
	const texts = ids.flatMap((id) => {
		const text = findMessage(id);
		return text === undefined ? [] : [{ id, text }];
	});

	// Without these texts, the test below would hold none of them, and pass.
	it('reads every part that a level or a chapter always has', () => {
		expect(LEVEL_FILE_NAMES.length).toBeGreaterThan(0);
		expect(required.filter((id) => !texts.some((text) => text.id === id))).toEqual([]);
	});

	it.each(texts)('$id closes each of its marks and holds no HTML', ({ text }) => {
		expect(wrongMarks(text)).toBe(undefined);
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
