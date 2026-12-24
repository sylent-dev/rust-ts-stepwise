import { describe, expect, it } from 'vitest';
import {
	fold,
	foldQuery,
	isForTexts,
	nearestSpans,
	type Span,
	wordSpans,
	wordsOf
} from './search-text.ts';

/** The letters of `text` that each span holds. */
const lettersOf = (text: string, spans: readonly Span[]) =>
	spans.map(({ start, end }) => text.slice(start, end));

describe('fold', () => {
	it('reads the case, the accents, an underscore and an apostrophe as the search compares them', () => {
		expect(fold('Turn_Left()')).toBe('turn left()');
		expect(fold('Répéter À')).toBe('repeter a');
		expect(fold('un mot')).toBe('un mot');
		expect(fold('l’objet')).toBe("l'objet");
	});

	it('keeps the length of the text, so that a letter found lies at the same place', () => {
		for (const text of ['İstanbul', 'ﬁn', 'a😀b', 'Ça_va', 'l’eau']) {
			expect(fold(text)).toHaveLength(text.length);
		}
	});

	it('reads the spaces around the letters typed and in a row as one', () => {
		expect(foldQuery('  turn   LEFT ')).toBe('turn left');
	});
});

describe('the words typed', () => {
	it('come each once', () => {
		expect(wordsOf('turn left turn')).toEqual(['turn', 'left']);
		expect(wordsOf('')).toEqual([]);
	});

	it('are looked for in the texts from three letters, or as a sign of the code', () => {
		expect(['a', 'if', 'mur', '%', '<='].filter(isForTexts)).toEqual(['mur', '%', '<=']);
	});
});

describe('wordSpans', () => {
	it('finds a word at the start of the words of a text, never inside one', () => {
		const text = 'return, turn_left() and turns';
		expect(wordSpans(text, 'turn', 'en')).toEqual([
			{ start: 8, end: 12 },
			{ start: 24, end: 28 }
		]);
	});

	it.each([
		['ramasser', "ramasse l'objet", ['ramasse']],
		['boucles', 'une boucle', ['boucle']],
		['repeter', 'repete son bloc', ['repete']],
		['renvoyer', 'renvoie une valeur', ['renvo']]
	])('finds the French word %s whatever its ending', (word, text, found) => {
		expect(lettersOf(text, wordSpans(text, word, 'fr'))).toEqual(found);
	});

	it.each([
		['turning', 'it turns left', ['turn']],
		['walls', 'a wall', ['wall']],
		['erase', 'erasing the paint', ['eras']]
	])('finds the English word %s whatever its ending', (word, text, found) => {
		expect(lettersOf(text, wordSpans(text, word, 'en'))).toEqual(found);
	});

	it('keeps the ending of a word that it would leave too short', () => {
		expect(wordSpans('a use, a user', 'uses', 'en')).toEqual([]);
		expect(wordSpans('mu, mur', 'mur', 'fr')).toEqual([{ start: 4, end: 7 }]);
	});

	it('finds a sign of the code wherever it lies', () => {
		expect(wordSpans('7%2 % 3', '%', 'en')).toEqual([
			{ start: 1, end: 2 },
			{ start: 4, end: 5 }
		]);
	});
});

describe('nearestSpans', () => {
	const at = (...starts: number[]): Span[] => starts.map((start) => ({ start, end: start + 2 }));

	it('gives the places of the words that lie the nearest together', () => {
		expect(nearestSpans([at(0, 50), at(20, 53)])).toEqual([...at(50), ...at(53)]);
		expect(nearestSpans([at(30), at(20)])).toEqual([...at(30), ...at(20)]);
	});

	it('gives the first place of a word alone', () => {
		expect(nearestSpans([at(10, 40)])).toEqual(at(10));
	});

	it('gives nothing when a word has no place, nor without a word', () => {
		expect(nearestSpans([at(0), []])).toBeUndefined();
		expect(nearestSpans([])).toBeUndefined();
	});
});
