// How the search of the manual compares what is typed with a text (see Manual in specs.md): both
// folded, so that the case, the accents and an underscore don't matter, and where the words typed lie
// in the text. Pure, and it knows nothing of what the texts are, nor of how the list shows them.

import type { Language } from '#lib/i18n.ts';

/** A stretch of a text, from its letter `start` to the one before `end`. */
export interface Span {
	readonly start: number;
	readonly end: number;
}

/** A letter or a digit, which a word is made of, where a sign of the code (`%`) has none. */
const LETTER = /[\p{L}\p{N}]/u;

/**
 * The letters that a word needs to be looked for in the texts: `if`, *à* or *un*, met everywhere
 * there, are only looked for in the names.
 */
const SHORTEST_WORD = 3;

/** The letters that a word keeps at least once its ending is taken away: *mur* of *murs*. */
const SHORTEST_STEM = 3;

/**
 * The letters from which what is left of a word once its ending is taken away is enough to tell the
 * words of its family (*turn* of *turning*): shorter, it starts others too (*this*, *thi*, *third*),
 * and what follows it in the text must be an ending as well.
 */
const SURE_STEM = 4;

/**
 * The endings that a word loses to be looked for in the texts, folded, the longest first, so that
 * *ramasser* finds *Ramasse l’objet* and *boucles*, *boucle*: those of the verbs (*renvoyer* finds
 * *renvoie*) and of the plurals. A verb that changes more than its ending (*peindre*, *peint*) is
 * found as it is typed alone. The French *ent* is not one: rarely typed (*tournent*), it would make
 * *comm* of *comment*, which starts *commande*.
 */
const ENDINGS = {
	en: ['ing', 'ed', 'es', 'e', 's'],
	fr: ['yer', 'ees', 'ant', 'er', 'ir', 're', 'es', 'ez', 'ee', 'e', 's', 'x']
} as const satisfies Record<Language, readonly string[]>;

/**
 * A character as the search compares it: in lowercase, without its accents, an underscore or any
 * space read as a space, the apostrophe of a text as the one of a keyboard; the character itself
 * when folding it would change its length, so that a letter found in the folded text lies at the
 * same place in the text.
 */
function foldCharacter(character: string): string {
	if (character === '_' || /^\s$/u.test(character)) return ' ';
	if (character === '’') return "'";
	const folded = character.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
	return folded.length === character.length ? folded : character;
}

/**
 * A text as the search compares it, as long as the text itself: `Turn_Left()` and `turn left()`
 * fold the same, and so do `é` and `e`.
 */
export function fold(text: string): string {
	return Array.from(text, foldCharacter).join('');
}

/**
 * The letters typed as the search compares them: their spaces around and in a row are one, and the
 * sign that ends a sentence (*tourner ?*) is left out, unless it is typed alone.
 */
export function foldQuery(query: string): string {
	// An accent typed apart from its letter, as some documents copy it, joins it.
	const typed = query.normalize('NFC').trim();
	return fold((typed.replace(/[\s.?!…]+$/u, '') || typed).replace(/\s+/gu, ' '));
}

/** The words typed, each once, of letters folded (`foldQuery`). */
export function wordsOf(letters: string): string[] {
	return [...new Set(letters.split(' '))].filter((word) => word !== '');
}

/** Whether `word` is a sign of the code (`%`, `<=`), without a letter. */
export function isSign(word: string): boolean {
	return !LETTER.test(word);
}

/** Whether `word` is looked for in the texts: long enough, or a sign of the code. */
export function isForTexts(word: string): boolean {
	return word.length >= SHORTEST_WORD || isSign(word);
}

/** The first place of `letters` in `folded`, wherever they lie in its words, if any. */
export function firstSpan(folded: string, letters: string): Span | undefined {
	const start = folded.indexOf(letters);
	return start < 0 ? undefined : { start, end: start + letters.length };
}

/** `word` without its ending in `language`, if enough of it stays. */
function stemOf(word: string, language: Language): string {
	const ending = ENDINGS[language].find(
		(one) => word.endsWith(one) && word.length - one.length >= SHORTEST_STEM
	);
	return ending === undefined ? word : word.slice(0, -ending.length);
}

/** Where `letters` lie in `folded`, wherever they do. */
export function everySpan(folded: string, letters: string): Span[] {
	const spans: Span[] = [];
	for (
		let start = folded.indexOf(letters);
		start >= 0;
		start = folded.indexOf(letters, start + 1)
	) {
		spans.push({ start, end: start + letters.length });
	}
	return spans;
}

/** The letters of `folded` from `start` to the end of their word. */
function restOfWord(folded: string, start: number): string {
	return /^[\p{L}\p{N}]*/u.exec(folded.slice(start))?.[0] ?? '';
}

/** Whether `rest`, what follows a stem in a text, ends a word of its family: nothing, or an ending. */
function isEnding(rest: string, language: Language): boolean {
	return rest === '' || ENDINGS[language].some((ending) => ending === rest);
}

/** How many letters `one` and `other` share from their start. */
function sharedLetters(one: string, other: string): number {
	let count = 0;
	while (count < one.length && one.charAt(count) === other.charAt(count)) count += 1;
	return count;
}

/**
 * Every place where a word of `folded`, a text in `language`, starts as `word` does, whatever the
 * ending of `word`: the letters that the two share from their start.
 */
export function wordSpans(folded: string, word: string, language: Language): Span[] {
	const stem = stemOf(word, language);
	return everySpan(folded, stem).flatMap(({ start, end }) => {
		if (LETTER.test(folded.charAt(start - 1))) return [];
		const sameFamily =
			stem === word ||
			stem.length >= SURE_STEM ||
			folded.startsWith(word, start) ||
			isEnding(restOfWord(folded, end), language);
		if (!sameFamily) return [];
		return [{ start, end: start + sharedLetters(word, folded.slice(start, start + word.length)) }];
	});
}

/** How far the last of `spans` starts from the first one. */
function reach(spans: readonly Span[]): number {
	const starts = spans.map(({ start }) => start);
	return Math.max(...starts) - Math.min(...starts);
}

/**
 * A place of each word, the nearest together, the first ones when several are as near: `places`
 * holds the places of each. Nothing when a word has none.
 */
export function nearestSpans(places: readonly (readonly Span[])[]): readonly Span[] | undefined {
	let nearest: readonly Span[] | undefined;
	for (const from of places.flat()) {
		const together = places.flatMap(
			(ofWord) => ofWord.find((span) => span.start >= from.start) ?? []
		);
		if (together.length < places.length) continue;
		if (!nearest || reach(together) < reach(nearest)) nearest = together;
	}
	return nearest;
}
