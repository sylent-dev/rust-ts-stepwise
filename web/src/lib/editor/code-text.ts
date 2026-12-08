// A line of code written outside the editor, colored as the editor colors it, by what the core
// reads of it: the examples of the command menu and of the manual. The code of a sentence lies
// on a chip (shell/marked-text.svelte).

import { classifyLine } from '#lib/core/core.ts';
import { STRETCH_CLASSES } from './code-colors.ts';

/** A piece of a line of code, with the class of its color (`styles/code.css`) when it takes one. */
export interface CodePiece {
	readonly text: string;
	readonly color?: string;
}

/**
 * The pieces of a line of code, from left to right, the whole line: each stretch that the core
 * reads, with its color, and what lies between two of them, the spaces, without one.
 */
export function codePieces(line: string): CodePiece[] {
	const pieces: CodePiece[] = [];
	let at = 0;
	for (const { kind, from, to } of classifyLine(line)) {
		if (from > at) pieces.push({ text: line.slice(at, from) });
		const color = STRETCH_CLASSES[kind];
		const text = line.slice(from, to);
		pieces.push(color === undefined ? { text } : { text, color });
		at = to;
	}
	if (at < line.length) pieces.push({ text: line.slice(at) });
	return pieces;
}
