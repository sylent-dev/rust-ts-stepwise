// What F1 and Ctrl+click look up in the manual (see Manual and Code editor in specs.md): the word
// of the language that a stretch of a line of code is, at its place in the manual, the one of the
// column **New** of a goal (word-places.ts). The core says what each stretch of the line is
// (`classifyLine`), as it does to color the code, so that no rule of the language is written here;
// which stretch the cursor or the pointer is on, the level screen says (word-leads.ts).

import type { Notion, Stretch } from '#lib/core/core.ts';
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
 * The place in the manual of the word of the language that the stretch at `index` of `line` is,
 * `stretches` being the stretches of that line; nothing for a stretch that is no word of the
 * language: a name, a function of the program, a number, a text, a parenthesis.
 */
export function wordPlaceAt(
	line: string,
	stretches: readonly Stretch[],
	index: number
): ManualPlace | undefined {
	const notion = notionAt(line, stretches, index);
	return notion === undefined ? undefined : wordPlace(notion);
}
