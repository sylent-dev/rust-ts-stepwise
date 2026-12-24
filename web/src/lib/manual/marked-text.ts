// A text of the manual as the results of its search write it (see Manual in specs.md): its words of
// code apart, cut around the letters found, whole for a name, or the lines around them for a text.
// Pure, so it is tested without a page.

import type { Span } from './search-text.ts';

/** A piece of a text: a few words, or a word of code, which the list writes in its font. */
export interface Piece {
	readonly text: string;
	readonly code: boolean;
}

/**
 * A stretch of a text, of letters found or of others: one mark around the letters found, across
 * words and code.
 */
export interface Stretch {
	readonly found: boolean;
	readonly pieces: readonly Piece[];
}

/**
 * How many letters an excerpt shows at most before the first ones found, when its sentence starts
 * further: about a line of the column of the sections, so that they are in view on the two lines of
 * a result.
 */
const LEAD = 24;

/** The letters of a text, its pieces joined. */
export function textOf(pieces: readonly Piece[]): string {
	return pieces.map(({ text }) => text).join('');
}

/** The pieces between the letters `start` and `end` of their text, cut where they fall. */
function between(pieces: readonly Piece[], start: number, end: number): Piece[] {
	let offset = 0;
	return pieces.flatMap(({ text, code }) => {
		const from = offset;
		offset += text.length;
		const piece = text.slice(Math.max(start, from) - from, Math.max(end - from, 0));
		return piece === '' ? [] : [{ text: piece, code }];
	});
}

/** The spans in their order, those that meet or that share letters as one. */
function merged(spans: readonly Span[]): Span[] {
	const apart: Span[] = [];
	for (const span of [...spans].sort((one, other) => one.start - other.start)) {
		const last = apart.at(-1);
		if (last && span.start <= last.end) {
			apart.splice(-1, 1, { start: last.start, end: Math.max(last.end, span.end) });
		} else apart.push(span);
	}
	return apart;
}

/** A text, or its letters `within`, cut around the letters of `spans`, in any order. */
export function markedText(
	pieces: readonly Piece[],
	spans: readonly Span[],
	within: Span = { start: 0, end: textOf(pieces).length }
): Stretch[] {
	const stretches: Stretch[] = [];
	let from = within.start;
	const cutTo = (to: number, found: boolean) => {
		if (to > from) stretches.push({ found, pieces: between(pieces, from, to) });
		from = to;
	};
	for (const { start, end } of merged(spans)) {
		cutTo(start, false);
		cutTo(end, true);
	}
	cutTo(within.end, false);
	return stretches;
}

/**
 * The sentence of a text that holds the letters of `spans`, cut around them: from its start, or
 * from the few words before them when it starts too far, `…` before those; until its end.
 */
export function excerptOf(pieces: readonly Piece[], spans: readonly Span[]): Stretch[] {
	const text = textOf(pieces);
	const first = Math.min(...spans.map(({ start }) => start));
	const last = Math.max(...spans.map(({ end }) => end));
	const sentence = [...text.slice(0, first).matchAll(/[.!?]\s/gu)].at(-1);
	const sentenceStart = sentence ? sentence.index + sentence[0].length : 0;
	const sentenceEnd = /[.!?](?=\s|$)/u.exec(text.slice(last));
	const end = sentenceEnd ? last + sentenceEnd.index + 1 : text.length;
	if (first - sentenceStart <= LEAD) {
		return markedText(pieces, spans, { start: sentenceStart, end });
	}
	const space = text.indexOf(' ', first - LEAD);
	const start = space < 0 || space >= first ? first : space + 1;
	return [
		{ found: false, pieces: [{ text: '… ', code: false }] },
		...markedText(pieces, spans, { start, end })
	];
}
