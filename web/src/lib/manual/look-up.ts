// What F1 looks up in the manual (see Manual and Code editor in specs.md): the word of the language
// at the cursor of the code, at its place in the manual, the one of the column **New** of a goal
// (word-places.ts). The core says what each stretch of the line is (`classifyLine`), as it does to
// color the code, so that no rule of the language is written here.

import { classifyLine, type Notion, type Stretch } from '#lib/core/core.ts';
import type { ManualPlace } from './manual-link.ts';
import { WORD_PLACES, wordPlace } from './word-places.ts';

/** Whether `word` is a word of the language, as the column **New** writes it. */
function isNotion(word: string): word is Notion {
	return Object.hasOwn(WORD_PLACES, word);
}

/** The text of `stretch` in `line`. */
function textOf(line: string, stretch: Stretch | undefined): string | undefined {
	return stretch && line.slice(stretch.from, stretch.to);
}

/**
 * The word of the language that the stretch at `index` of `line` is: a keyword, `else if` from
 * either of its two words, `true` or `false`, a built-in function with its parentheses
 * (`forward()`), a color, an operator or `=`, the `#` of a comment; none for a name, a function of
 * the program, a number, a text, a parenthesis, a comma or a `:`.
 */
function notionAt(line: string, stretches: readonly Stretch[], index: number): Notion | undefined {
	const stretch = stretches[index];
	const text = textOf(line, stretch);
	if (!stretch || text === undefined) return undefined;
	switch (stretch.kind) {
		case 'keyword': {
			const before = stretches[index - 1];
			const next = stretches[index + 1];
			if (text === 'else' && next?.kind === 'keyword' && textOf(line, next) === 'if') {
				return 'else if';
			}
			if (text === 'if' && before?.kind === 'keyword' && textOf(line, before) === 'else') {
				return 'else if';
			}
			return isNotion(text) ? text : undefined;
		}
		case 'boolean':
		case 'color':
		case 'symbol':
			return isNotion(text) ? text : undefined;
		case 'function': {
			// A built-in function; a function of the program is no word of the language.
			const called = `${text}()`;
			return isNotion(called) ? called : undefined;
		}
		case 'comment':
			return '#';
		case 'number':
		case 'text':
		case 'name':
		case 'invalid':
			return undefined;
	}
}

/**
 * Whether the cursor, at `at` in the line, is on `stretch`: in it, or just after it, as on a word
 * just typed. A comment is looked up by its `#` alone, the cursor before or after it: the rest is
 * the learner's text.
 */
function touches(stretch: Stretch, at: number): boolean {
	const end = stretch.kind === 'comment' ? stretch.from + 1 : stretch.to;
	return stretch.from <= at && at <= end;
}

/**
 * The place of the manual that F1 opens for the cursor at `at`, an offset of the text of its
 * `line`: the place of the word of the language that the cursor is on, or just after; when it
 * touches two stretches (`x+`), the one that it is in, then the one before it. Nothing when it
 * touches no word of the language: a blank, a number, a text, a name.
 */
export function lookUpAt(line: string, at: number): ManualPlace | undefined {
	const stretches = classifyLine(line);
	// From the last to the first: the stretch that the cursor is in, before the one that ends at
	// it.
	const touched = stretches.flatMap((stretch, index) => (touches(stretch, at) ? [index] : []));
	for (const index of touched.reverse()) {
		const notion = notionAt(line, stretches, index);
		if (notion !== undefined) return wordPlace(notion);
	}
	return undefined;
}
