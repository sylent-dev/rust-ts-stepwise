// The place of the cursor, as the status bar of the screen writes it (`Ln 7, Col 12`; see Level
// screen in specs.md): its line and its column, both from 1. The column counts characters, as
// the core and the learner count them, an emoji or an accent being one, where CodeMirror counts
// the units of a JavaScript text, two for an emoji (see Positions in docs/technical-choices.md).

import type { EditorState, Text } from '@codemirror/state';

/** The place of the cursor: its line and its column, both from 1. */
export interface Cursor {
	readonly line: number;
	/** In characters from the start of the line, the first one being 1. */
	readonly column: number;
}

/**
 * The place of the cursor of a state: the end of the selection that moves, as a code editor
 * shows it while the learner selects.
 */
export function cursorOf(state: EditorState): Cursor {
	const { head } = state.selection.main;
	const line = state.doc.lineAt(head);
	// eslint-disable-next-line @typescript-eslint/no-misused-spread -- the core counts the Unicode scalar values of a line, which a spread gives, not what a reader sees as one sign: an emoji made of several counts for each, in the column as in the messages
	const before = [...line.text.slice(0, head - line.from)];
	return { line: line.number, column: before.length + 1 };
}

/**
 * A place of the code by its line, as F1 and Ctrl+click find the word there (see Code editor in
 * specs.md): the text of the line, where it starts in the code, and the place in it, as offsets
 * of a JavaScript text, as the core reads a line and the code.
 */
export interface LinePlace {
	readonly text: string;
	/** Where the line starts in the code. */
	readonly from: number;
	/** From the start of the line. */
	readonly at: number;
}

/** The place `at` of a document, an offset of it, by its line. */
export function linePlaceOf(doc: Text, at: number): LinePlace {
	const line = doc.lineAt(at);
	return { text: line.text, from: line.from, at: at - line.from };
}

/** The place of the cursor of a state, by its line: the end of the selection that moves. */
export function cursorLineOf(state: EditorState): LinePlace {
	return linePlaceOf(state.doc, state.selection.main.head);
}
