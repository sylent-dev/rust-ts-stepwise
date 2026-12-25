// A text of the manual as a line of pieces, its words of code apart, without its stresses nor its
// links: what its search looks into and what its results write (see Manual in specs.md).

import type { Inline } from './manual-section.ts';

/** A piece of a text: a few words, or a word of code, which a list writes in its font. */
export interface Piece {
	readonly text: string;
	readonly code: boolean;
}

/** The pieces of a text of the manual, without its marks, the end of a line as a space. */
export function piecesOf(inlines: readonly Inline[]): Piece[] {
	return inlines.flatMap((inline): Piece[] => {
		switch (inline.kind) {
			case 'text':
				return [{ text: inline.text, code: false }];
			case 'code':
				return [{ text: inline.text, code: true }];
			case 'break':
				return [{ text: ' ', code: false }];
			case 'strong':
			case 'emphasis':
			case 'link':
				return piecesOf(inline.children);
		}
	});
}

/** The letters of a text, its pieces joined. */
export function textOf(pieces: readonly Piece[]): string {
	return pieces.map(({ text }) => text).join('');
}

/** The letters of a text of the manual, without its marks, as an anchor and a test read them. */
export function plainText(inlines: readonly Inline[]): string {
	return textOf(piecesOf(inlines));
}
