// The search of the manual (see Manual in specs.md): what it finds for the letters typed among the
// sections, their parts and their entries, by their names, then by what they say, each under its
// place, and where the letters found lie. Pure, so it is tested without a page.

import type { Language } from '#lib/i18n.ts';
import type { ManualPlace } from './manual-link.ts';
import { excerptOf, markedText, type Stretch } from './marked-text.ts';
import type { Findable, SearchedText } from './search-index.ts';
import { type Piece, textOf } from './text-pieces.ts';
import {
	everySpan,
	firstSpan,
	foldQuery,
	isForTexts,
	isSign,
	nearestSpans,
	type Span,
	wordSpans,
	wordsOf
} from './word-match.ts';

/**
 * The command that the search suggests when it finds nothing, a word of the language, never
 * translated; a test holds that it finds something.
 */
export const SUGGESTED_COMMAND = 'forward';

/** A result: a name, cut around the letters found, and the place of the manual that it opens. */
export interface Result extends ManualPlace {
	readonly name: readonly Stretch[];
	/** For what is found by what it says: the sentence that holds the letters found, cut too. */
	readonly excerpt?: readonly Stretch[];
	/** The language it is written in, the one of its section. */
	readonly language: Language;
}

/** The results of one place, under it. */
export interface Group {
	readonly place: readonly (readonly Piece[])[];
	/**
	 * The language its place is written in, the one of its section: nothing for the sections,
	 * which lie in the manual, a word of the interface.
	 */
	readonly language: Language | undefined;
	readonly results: readonly Result[];
}

/** What the search finds: by the names first, then in the texts of what no name found. */
export interface Found {
	readonly names: readonly Group[];
	readonly texts: readonly Group[];
}

/** What is looked for: the letters typed, folded, whole and word by word. */
interface Query {
	readonly letters: string;
	readonly words: readonly string[];
}

/**
 * Where a name holds what is typed: its letters side by side, or else each word on its own
 * (*left turn* for `turn_left()`), wherever they lie in the words of the name.
 */
function inName({ folded }: SearchedText, { letters, words }: Query): Span[] | undefined {
	const whole = firstSpan(folded, letters);
	if (whole) return [whole];
	const spans = words.flatMap((word) => firstSpan(folded, word) ?? []);
	return spans.length < words.length ? undefined : spans;
}

/**
 * The results of `findable` by its names: each of those that hold what is typed, or else its names
 * together (*red yellow* for `red, yellow, blue`).
 */
function byNames({ names, heading, language, section, anchor }: Findable, query: Query): Result[] {
	const each = names.flatMap(({ name, ...place }) => {
		const spans = inName(name, query);
		return spans ? [{ ...place, language, name: markedText(name.pieces, spans) }] : [];
	});
	// The commas between the names are those of the list, no sign of the code to find.
	if (each.length > 0 || query.words.every(isSign)) return each;
	const spans = inName(heading, query);
	return spans ? [{ section, anchor, language, name: markedText(heading.pieces, spans) }] : [];
}

/**
 * Where a word typed lies in a text in `language`: a word whatever its ending, a sign of the code in
 * its words of code alone, or `:` would be found in every sentence that holds one.
 */
function placesIn({ folded, foldedCode }: SearchedText, word: string, language: Language): Span[] {
	return isSign(word) ? everySpan(foldedCode, word) : wordSpans(folded, word, language);
}

/**
 * The result of `findable` by what it says: the first of its texts that holds each word typed that
 * its names lack, or each word typed when they lack none but a word too short for the texts, left
 * aside. Nothing when every word typed is too short.
 */
function byTexts(findable: Findable, { words }: Query): Result | undefined {
	const { heading, texts, language, section, anchor } = findable;
	const long = words.filter(isForTexts);
	const lacking = long.filter((word) => !heading.folded.includes(word));
	const needed = lacking.length > 0 ? lacking : long;
	for (const text of texts) {
		const spans = nearestSpans(needed.map((word) => placesIn(text, word, language)));
		if (!spans) continue;
		const named = long.flatMap((word) => firstSpan(heading.folded, word) ?? []);
		return {
			section,
			anchor,
			language,
			name: markedText(heading.pieces, named),
			excerpt: excerptOf(text.pieces, spans)
		};
	}
	return undefined;
}

/** What was found of a section, of a part or of an entry. */
interface Hit {
	readonly findable: Findable;
	readonly results: readonly Result[];
}

/** The results of `hits` under their places, in the order of the first one of each. */
function grouped(hits: readonly Hit[]): Group[] {
	const groups = new Map<string, Group & { results: Result[] }>();
	for (const { findable, results } of hits) {
		const { place, language } = findable;
		// Its names joined tell one place from another.
		const key = place.map(textOf).join(' › ');
		const group = groups.get(key) ?? {
			place,
			language: place.length === 0 ? undefined : language,
			results: []
		};
		group.results.push(...results);
		groups.set(key, group);
	}
	return [...groups.values()];
}

/**
 * What the search finds for `query` in `index`, whatever the case and the accents of the letters
 * typed, an underscore read as a space: the names that hold them, then, of what no name found, the
 * texts that hold each word typed, whatever its ending; each in the order of the manual, under its
 * place. Nothing for letters that are only spaces.
 */
export function search(index: readonly Findable[], query: string): Found {
	const letters = foldQuery(query);
	if (letters === '') return { names: [], texts: [] };
	const typed: Query = { letters, words: wordsOf(letters) };
	const names: Hit[] = [];
	const texts: Hit[] = [];
	for (const findable of index) {
		const results = byNames(findable, typed);
		if (results.length > 0) {
			names.push({ findable, results });
			continue;
		}
		const result = byTexts(findable, typed);
		if (result) texts.push({ findable, results: [result] });
	}
	return { names: grouped(names), texts: grouped(texts) };
}
