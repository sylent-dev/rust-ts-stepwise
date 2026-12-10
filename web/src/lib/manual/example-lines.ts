// The lines of an example of the manual as its code writes them (see Manual in specs.md): each in
// its pieces, colored as the editor colors them, and, in an example that the checks refuse, the
// stretch of its error apart, which the page draws over the wave of the editor.

import type { Span } from '#lib/core/core.ts';
import { codePieces, type CodePiece } from '#lib/editor/code-text.ts';

/** The place of the wave under an error, in its line. */
export interface WavePlace {
	/** Its line, from 1. */
	readonly line: number;
	/** Where its stretch starts and ends in the line, in UTF-16 code units, from 0. */
	readonly from: number;
	readonly to: number;
}

/** A line of an example, in its pieces from left to right. */
export interface ExampleLine {
	readonly before: readonly CodePiece[];
	/**
	 * The pieces under the wave of an error, after `before`: none on a line without one, and an
	 * empty list where something is missing, between two characters.
	 */
	readonly wave?: readonly CodePiece[];
	/** The pieces after the wave; none on a line without one. */
	readonly after: readonly CodePiece[];
}

/**
 * The place in its line of the stretch `span` of the text `code`, as the checks give it: cut at
 * the end of its line, since the wave of an example stays on one line.
 */
export function wavePlace(code: string, span: Span): WavePlace {
	const lineStart = code.slice(0, span.from).lastIndexOf('\n') + 1;
	const lineEnd = code.indexOf('\n', span.from);
	const end = Math.min(span.to, lineEnd === -1 ? code.length : lineEnd);
	return {
		line: span.line,
		from: span.from - lineStart,
		to: Math.max(end, span.from) - lineStart
	};
}

/** The lines of `code`, the stretch at `wave` apart, if it has one. */
export function exampleLines(code: string, wave?: WavePlace): ExampleLine[] {
	return code.split('\n').map((line, index) => {
		const pieces = codePieces(line);
		if (wave?.line !== index + 1) return { before: pieces, after: [] };
		return {
			before: piecesBetween(pieces, 0, wave.from),
			wave: piecesBetween(pieces, wave.from, wave.to),
			after: piecesBetween(pieces, wave.to, line.length)
		};
	});
}

/** The pieces of a line between two places of it, each cut to keep its color. */
function piecesBetween(pieces: readonly CodePiece[], from: number, to: number): CodePiece[] {
	const between: CodePiece[] = [];
	let at = 0;
	for (const piece of pieces) {
		const start = Math.max(from - at, 0);
		const end = Math.min(to - at, piece.text.length);
		if (start < end) between.push({ ...piece, text: piece.text.slice(start, end) });
		at += piece.text.length;
	}
	return between;
}
