// Where a word of the code leads (see Code editor in specs.md): F1 finds the word at the cursor,
// Ctrl+click the word under the pointer. A word of the language leads to its place in the manual
// (manual/look-up.ts); a name of the program, a function, a variable or a parameter, to its
// declaration, which Ctrl+click alone goes to, F1 opening the manual; the core gives it with the
// names that a line may use (`namesAt`, those of the command menu). It says what each stretch of the line
// is too (`classifyLine`), so that no rule of the language is written here.

import { classifyLine, namesAt, type Stretch } from '#lib/core/core.ts';
import type { LinePlace } from '#lib/editor/cursor.ts';
import { wordPlaceAt } from '#lib/manual/look-up.ts';
import type { ManualPlace } from '#lib/manual/manual-link.ts';

/**
 * Where a word leads: its place in the manual, or the declaration of a name of the program, where
 * its name starts, an offset of the code.
 */
export type WordLead =
	| { readonly kind: 'manual'; readonly place: ManualPlace }
	| { readonly kind: 'declaration'; readonly at: number };

/**
 * A word of the code that leads somewhere: where it leads, and its stretch, offsets of the code,
 * which Ctrl+click underlines; the `#` alone of a comment.
 */
export type LeadingWord = WordLead & { readonly from: number; readonly to: number };

/**
 * How a place finds its word: the cursor, in the word or just after it, as after a word just
 * typed; the pointer, on one of its characters.
 */
export type FoundBy = 'cursor' | 'pointer';

/**
 * The end of what a place finds of a stretch: a comment by its `#` alone, the rest of it being the
 * learner's text.
 */
function endOf(stretch: Stretch): number {
	return stretch.kind === 'comment' ? stretch.from + 1 : stretch.to;
}

/**
 * The stretches of a line that the place `at` finds, by their indexes, in the order they are
 * tried: for the cursor, the one that it is in, then the one that ends at it (`x+`); for the
 * pointer, the one that holds the character under it.
 */
function foundAt(stretches: readonly Stretch[], at: number, by: FoundBy): number[] {
	const found = stretches.flatMap((stretch, index) => {
		const end = endOf(stretch);
		const holds = stretch.from <= at && (by === 'cursor' ? at <= end : at < end);
		return holds ? [index] : [];
	});
	// From the last to the first: the stretch that the cursor is in, before the one that ends at it.
	return found.reverse();
}

/**
 * Where the name `name` is declared, for its stretch at `from` in the code: a function by its
 * definition, called with its parentheses (`function`); a variable by its `let`, a parameter
 * among those of its function (`name`). The names are those that a line written there may use,
 * declared above it in the blocks open there, as the checks see them: nothing for a name declared
 * nowhere above, nor for the name of a declaration itself, nor under a syntax error above, which
 * hides them.
 */
function declarationOf(
	code: string,
	from: number,
	name: string,
	kind: 'function' | 'name'
): number | undefined {
	const names = namesAt(code, from);
	if (names.kind === 'hidden') return undefined;
	const declared =
		kind === 'function'
			? names.functions.find((found) => found.name === name)?.defined
			: names.variables.findLast((found) => found.name === name)?.declared;
	return declared?.from;
}

/** Where the stretch at `index` of the line of `place` leads; nothing when it leads nowhere. */
function leadOf(
	code: string,
	{ text, from }: LinePlace,
	stretches: readonly Stretch[],
	index: number
): LeadingWord | undefined {
	const stretch = stretches[index];
	if (!stretch) return undefined;
	const word = { from: from + stretch.from, to: from + endOf(stretch) };
	const place = wordPlaceAt(text, stretches, index);
	if (place) return { kind: 'manual', place, ...word };
	if (stretch.kind !== 'function' && stretch.kind !== 'name') return undefined;
	const at = declarationOf(code, word.from, text.slice(stretch.from, stretch.to), stretch.kind);
	return at === undefined ? undefined : { kind: 'declaration', at, ...word };
}

/**
 * The word that a place of `code` finds, as the cursor or the pointer finds it (`by`), when it
 * leads somewhere: a word of the language, a built-in function, a color, an operator, the `#` of
 * a comment, to its place in the manual; a name of the program to its declaration; when the
 * cursor touches two stretches (`x+`), the one that it is in, then the one before it. Nothing on
 * a blank, a number, a text, a parenthesis or a name declared nowhere above.
 */
export function wordLeadAt(code: string, place: LinePlace, by: FoundBy): LeadingWord | undefined {
	const stretches = classifyLine(place.text);
	for (const index of foundAt(stretches, place.at, by)) {
		const lead = leadOf(code, place, stretches, index);
		if (lead) return lead;
	}
	return undefined;
}
