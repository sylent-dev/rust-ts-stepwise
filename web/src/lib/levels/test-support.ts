// What the tests of the levels and of their texts share: the lines that the editor finds too long
// in a starting code. Used by the tests alone; the core must be loaded first (`loadTestCore`).

import { Text } from '@codemirror/state';
import { underlinesOf } from '#lib/editor/checks.ts';
import { explainByCode } from '#lib/editor/test-support.ts';

/**
 * The lines of a starting code that the editor underlines as too long: a level never asks the
 * learner for what the editor advises against.
 */
export function linesTooLong(code: string): string[] {
	const document = Text.of(code.split('\n'));
	return underlinesOf(document, explainByCode)
		.filter(({ kind }) => kind === 'long-line')
		.map(({ from }) => document.lineAt(from).text);
}
