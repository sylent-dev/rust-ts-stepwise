import { describe, expect, it } from 'vitest';
import { excerptOf, markedText, type Stretch } from './marked-text.ts';
import { type Piece, textOf } from './text-pieces.ts';
import type { Span } from './word-match.ts';

const words = (text: string): Piece => ({ text, code: false });
const code = (text: string): Piece => ({ text, code: true });

/** A text cut, as one line: the letters found between brackets. */
const read = (stretches: readonly Stretch[]) =>
	stretches.map(({ found, pieces }) => (found ? `[${textOf(pieces)}]` : textOf(pieces))).join('');

/** Where each of `found` lies first in the text of `pieces`. */
const spansOf = (pieces: readonly Piece[], ...found: string[]): Span[] =>
	found.map((letters) => {
		const start = textOf(pieces).indexOf(letters);
		return { start, end: start + letters.length };
	});

describe('markedText', () => {
	it('cuts a text around the letters found, in one stretch across words and code', () => {
		const text = [words('A missing '), code(':'), words(' somewhere')];
		expect(markedText(text, [{ start: 2, end: 11 }])).toEqual([
			{ found: false, pieces: [words('A ')] },
			{ found: true, pieces: [words('missing '), code(':')] },
			{ found: false, pieces: [words(' somewhere')] }
		]);
	});

	it('marks each word found, in the order of the text, those that share letters as one', () => {
		const text = [words('turning left')];
		expect(read(markedText(text, spansOf(text, 'left', 'turn')))).toBe('[turn]ing [left]');
		expect(read(markedText(text, spansOf(text, 'turning', 'turn')))).toBe('[turning] left');
		expect(read(markedText(text, spansOf(text, 'turn', 'ing')))).toBe('[turning] left');
	});

	it('leaves a text whole when nothing is found in it', () => {
		expect(markedText([code('drop()')], [])).toEqual([{ found: false, pieces: [code('drop()')] }]);
	});
});

describe('excerptOf', () => {
	it('gives the sentence that holds the letters found, whole when they come soon in it', () => {
		const text = [words('A first one. Turns to its left, on '), code('7.5'), words('. Then more.')];
		expect(read(excerptOf(text, spansOf(text, 'left')))).toBe('Turns to its [left], on 7.5.');
	});

	it('starts a few words before the letters found when their sentence starts too far', () => {
		const text = [words('Here, the inner loop makes the robot turn a whole turn')];
		expect(read(excerptOf(text, spansOf(text, 'whole')))).toBe(
			'… makes the robot turn a [whole] turn'
		);
	});

	it('starts at the letters found after a word longer than what it shows before them', () => {
		const text = [words(`${'a'.repeat(40)} left`)];
		expect(read(excerptOf(text, spansOf(text, 'left')))).toBe('… [left]');
	});

	it('holds every word found, from a sentence to the next', () => {
		const text = [words('It turns. It goes left. It stops.')];
		expect(read(excerptOf(text, spansOf(text, 'left', 'turns')))).toBe(
			'It [turns]. It goes [left].'
		);
	});
});
