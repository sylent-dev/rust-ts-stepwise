import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { check, classifyLine, vocabulary } from '#lib/core/core.ts';
import { holdsWords, loadTestCore, shapeOf } from '#lib/core/test-support.ts';
import { LANGUAGES, loadLanguage, t } from '#lib/i18n.ts';
import { WORD_PLACES } from '#lib/manual/word-places.ts';
import { wrongMarks } from '#lib/shell/test-support.ts';
import {
	CATEGORIES,
	categoryMessage,
	givenMessage,
	givenTo,
	MENU_WORDS,
	menuEntries,
	type MenuWord,
	type WordEntry,
	wordMessage
} from './words.ts';

beforeAll(loadTestCore);

/** The words of the menu, as the core gives them now. */
function entries(): readonly WordEntry[] {
	return menuEntries(vocabulary());
}

/** The entry of a word. */
function entryOf(word: MenuWord): WordEntry | undefined {
	return entries().find((entry) => entry.word === word);
}

/** Whether a program writes a word: one of the pieces that the core reads in its lines. */
function writes(program: string, word: MenuWord): boolean {
	if (word === 'else if') return program.includes('else if ');
	return program
		.split('\n')
		.some((line) => classifyLine(line).some(({ from, to }) => line.slice(from, to) === word));
}

describe('menuEntries', () => {
	it('lists every word once, in the order of its categories, each category but Your names with a word at least', () => {
		const listed = entries();
		const categories = listed.map(({ category }) => category);

		expect(new Set(listed.map(({ word }) => word)).size).toBe(listed.length);
		expect([...new Set(categories)]).toEqual(CATEGORIES.filter((category) => category !== 'names'));
		expect(categories).toEqual(
			[...categories].sort((a, b) => CATEGORIES.indexOf(a) - CATEGORIES.indexOf(b))
		);
	});

	it('lists every built-in function of the core, in its order', () => {
		const builtins = vocabulary().builtins.map(({ name }) => name);

		expect(MENU_WORDS.filter((word) => builtins.some((name) => name === word))).toEqual(builtins);
	});

	it('lists the words of each category as the specifications do', () => {
		const wordsOf = (category: string) =>
			entries()
				.filter((entry) => entry.category === category)
				.map(({ word }) => word);

		expect(wordsOf('move')).toEqual(['forward', 'turn_left', 'turn_right']);
		expect(wordsOf('colors')).toEqual(['red', 'yellow', 'blue']);
		expect(wordsOf('control')).toEqual(['if', 'else if', 'else', 'while', 'repeat', 'break']);
		expect(wordsOf('logic')).toEqual(['not', 'and', 'or', 'true', 'false']);
		expect(wordsOf('variables')).toEqual(['let']);
		expect(wordsOf('functions')).toEqual(['function', 'return']);
	});

	it('names what a built-in function is given, as the core counts its values', () => {
		for (const { name, parameters } of vocabulary().builtins) {
			const expected = parameters === 0 ? undefined : parameters === 1 ? 'color' : 'values';
			expect([name, givenTo(name)]).toEqual([name, expected]);
		}
	});

	it('shows a built-in function with its parentheses and what it is given', () => {
		expect(entryOf('forward')?.label).toBe('forward()');
		expect(entryOf('start_painting')?.label).toBe('start_painting(color)');
		expect(entryOf('print')?.label).toBe('print(value, …)');
		expect(entryOf('else if')?.label).toBe('else if');
	});

	it('writes each word as the column New does, a built-in function with its parentheses', () => {
		expect(entryOf('forward')?.notion).toBe('forward()');
		expect(entryOf('start_painting')?.notion).toBe('start_painting()');
		expect(entryOf('print')?.notion).toBe('print()');
		expect(entryOf('repeat')?.notion).toBe('repeat');
		expect(entryOf('else if')?.notion).toBe('else if');
		expect(entryOf('red')?.notion).toBe('red');
	});

	it('gives each word a place in the manual, which Read the manual opens', () => {
		const unplaced = entries().filter(({ notion }) => !Object.hasOwn(WORD_PLACES, notion));

		expect(unplaced.map(({ word }) => word)).toEqual([]);
	});

	it('inserts a call with the cursor between its parentheses when it takes values, after them otherwise', () => {
		expect(entryOf('forward')?.snippet).toBe('forward()${}');
		expect(entryOf('here_is')?.snippet).toBe('here_is(${})');
		expect(entryOf('print')?.snippet).toBe('print(${})');
	});

	it('inserts a statement with its places to fill in, a block with its first line, and a word as it is', () => {
		expect(entryOf('if')?.snippet).toBe('if ${}:\n\t${}');
		expect(entryOf('else')?.snippet).toBe('else:\n\t${}');
		expect(entryOf('function')?.snippet).toBe('function ${}(${}):\n\t${}');
		expect(entryOf('let')?.snippet).toBe('let ${} = ${}');
		expect(entryOf('break')?.snippet).toBe('break${}');
		expect(entryOf('not')?.snippet).toBe('not${}');
		expect(entryOf('red')?.snippet).toBe('red${}');
	});
});

describe('the messages of the menu', () => {
	it('name a word as the name of a message is written', () => {
		expect(wordMessage('turn_left', 'text')).toBe('commands-word-turn-left-text');
		expect(wordMessage('else if', 'example')).toBe('commands-word-else-if-example');
		expect(categoryMessage('move')).toBe('commands-category-move');
		expect(givenMessage('values')).toBe('commands-given-values');
	});

	it.each(MENU_WORDS)('describe %s in one sentence', (word) => {
		const text = t(wordMessage(word, 'text'));

		expect(text).toMatch(/^\S.*\.$/);
		expect(text).not.toContain('\n');
		expect(wrongMarks(text, 'marks')).toBe(undefined);
	});
});

// In each language: a translation writes in it the examples that hold a name or a text, the same
// program as English, and English stands in for the others (see Interface language in specs.md).
describe.each(LANGUAGES)('the examples of the menu in %s', (language) => {
	/** The examples of English, by their words. */
	const english = new Map<MenuWord, string>();
	beforeAll(async () => {
		for (const word of MENU_WORDS) english.set(word, t(wordMessage(word, 'example')));
		await loadLanguage(language);
	});
	afterAll(async () => {
		await loadLanguage('en');
	});

	// The details of the menu hold 30 characters of an example on a line, at the size of its code
	// (command-panel.svelte): a longer line is cut at their edge.
	it.each(MENU_WORDS)('give %s an example whose lines hold in the details', (word) => {
		const lines = t(wordMessage(word, 'example')).split('\n');

		expect(lines.filter((line) => line.length > 30)).toEqual([]);
	});

	it.each(MENU_WORDS)('give %s an example that the checks accept, and that writes it', (word) => {
		const example = t(wordMessage(word, 'example'));

		expect(check(example)).toEqual([]);
		expect(writes(example, word)).toBe(true);
	});

	// The same program as English, its names, its texts and its comments translated, which a
	// translation writes once it has an example that holds them.
	it.each(MENU_WORDS)('give %s the example of English, its names and texts translated', (word) => {
		const example = t(wordMessage(word, 'example'));
		const reference = english.get(word) ?? '';

		expect(shapeOf(example)).toEqual(shapeOf(reference));
		if (language !== 'en' && holdsWords(reference)) expect(example).not.toBe(reference);
	});
});
