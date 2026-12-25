import { describe, expect, it } from 'vitest';
import {
	everySpan,
	fold,
	foldQuery,
	isForTexts,
	nearestSpans,
	type Span,
	wordSpans,
	wordsOf
} from './word-match.ts';

/** The letters of `text` that each span holds. */
const lettersOf = (text: string, spans: readonly Span[]) =>
	spans.map(({ start, end }) => text.slice(start, end));

describe('fold', () => {
	it('reads the case, the accents, an underscore and an apostrophe as the search compares them', () => {
		expect(fold('Turn_Left()')).toBe('turn left()');
		expect(fold('Répéter À')).toBe('repeter a');
		expect(fold('un\u00a0mot\u202f:')).toBe('un mot :');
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

	it('leaves out the sign that ends a sentence, unless it is typed alone', () => {
		expect(foldQuery('tourner à gauche\u202f!')).toBe('tourner a gauche');
		expect(foldQuery('turn left...')).toBe('turn left');
		expect(foldQuery('a !=')).toBe('a !=');
		expect(foldQuery('?')).toBe('?');
	});

	it('reads an accent typed apart from its letter', () => {
		expect(foldQuery('répéter'.normalize('NFD'))).toBe('repeter');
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
		['renvoyer', 'renvoie une valeur', ['renvo']],
		['lever', 'leve le pinceau', ['leve']],
		['murs', 'le mur, les murs, murmure', ['mur', 'murs']]
	])('finds the French word %s whatever its ending', (word, text, found) => {
		expect(lettersOf(text, wordSpans(text, word, 'fr'))).toEqual(found);
	});

	it.each([
		['turning', 'it turns left', ['turn']],
		['walls', 'a wall', ['wall']],
		['erase', 'erasing the paint', ['eras']],
		['maps', 'the map, mapped', ['map']],
		['uses', 'a use, a user', ['use']]
	])('finds the English word %s whatever its ending', (word, text, found) => {
		expect(lettersOf(text, wordSpans(text, word, 'en'))).toEqual(found);
	});

	it('finds a short stem only in the words of its family', () => {
		expect(wordSpans('this, the third thing', 'this', 'en')).toEqual([{ start: 0, end: 4 }]);
		expect(wordSpans('a commande, comme', 'comment', 'fr')).toEqual([]);
	});

	it('finds the words that go on after the letters typed, as they are typed', () => {
		expect(lettersOf('maps and mapped', wordSpans('maps and mapped', 'map', 'en'))).toEqual([
			'map',
			'map'
		]);
	});
});

describe('everySpan', () => {
	it('finds a sign of the code wherever it lies', () => {
		expect(everySpan('7%2 % 3', '%')).toEqual([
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
