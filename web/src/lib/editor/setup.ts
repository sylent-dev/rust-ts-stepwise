// What the editor is made of (see Code editor in specs.md and in docs/technical-choices.md): the
// parts of CodeMirror that it takes, one by one, rather than its ready-made set, which brings
// what the specifications leave out (several cursors, find and replace, folding).

import { history, standardKeymap } from '@codemirror/commands';
import { type Extension, Prec } from '@codemirror/state';
import { drawSelection, dropCursor, EditorView, keymap, lineNumbers } from '@codemirror/view';
import { checks, type Explain } from './checks.ts';
import { codeColors } from './code-colors.ts';
import { comments } from './edits.ts';
import { margin } from './margin.ts';
import { matchingParentheses } from './matching.ts';
import { pairKeys, pairs } from './pairs.ts';
import { runLinesShown } from './run-lines.ts';
import { indentation, indentationKeys } from './typing.ts';

/**
 * The undo and the redo of the browser itself (its menu, the menu of a right click) reach the
 * code through the history of the editor. A browser also sends them for Ctrl+Z pressed anywhere
 * on the page, to the code out of reach under a panel or a message in place of the screen
 * (Chromium): they are followed only while the keyboard is in the code. Anywhere else, the screen
 * hears the shortcut, or nothing does.
 */
const browserHistory: Extension = Prec.highest(
	EditorView.domEventHandlers({
		beforeinput(event, view) {
			if (event.inputType !== 'historyUndo' && event.inputType !== 'historyRedo') return false;
			if (view.hasFocus) return false;
			event.preventDefault();
			return true;
		}
	})
);

/**
 * The selection of the browser leaves the code with the keyboard. Safari follows the selection
 * rather than the keyboard: left in the code, the first arrow pressed on a button or in the
 * console took the keyboard back there, and the letters typed next changed the code. The editor
 * keeps its own selection, which the browser takes again once the keyboard is back. When the
 * window goes to the back, the code is still the active element: its keyboard stays there. The
 * element that takes the keyboard wouldn't say it: there is none after a click on what takes no
 * focus, as a button clicked in Safari on a Mac.
 */
const selectionLeaves: Extension = EditorView.domEventHandlers({
	blur(_event, view) {
		if (view.root.activeElement === view.contentDOM) return;
		const selection = view.contentDOM.ownerDocument.getSelection();
		if (selection && view.contentDOM.contains(selection.anchorNode)) selection.removeAllRanges();
	}
});

/**
 * The code comes back scrolled as it was left when the keyboard does. Safari puts its cursor at
 * the start of the code first, and scrolls there, just after it has said that the keyboard is
 * back: a long code jumped to its top. Put back before the page is drawn, and before the scroll
 * that a change of the code asks for, such as the line of an error clicked, which wins.
 */
const scrollStays: Extension = EditorView.domEventHandlers({
	focus(_event, view) {
		const { scrollTop, scrollLeft } = view.scrollDOM;
		view.requestMeasure({
			read: () => undefined,
			write: () => {
				view.scrollDOM.scrollTo({ top: scrollTop, left: scrollLeft, behavior: 'instant' });
			}
		});
	}
});

/**
 * The numbers of the lines. A press on them leaves the keyboard where it was, as a press in the
 * margin of the marks or of the padlocks does: the browser would give the focus to the box that
 * scrolls the code, and the letters typed then would not reach the code.
 */
const numbers: Extension = lineNumbers({
	domEventHandlers: {
		mousedown: (_view, _line, event) => event instanceof MouseEvent && event.button === 0
	}
});

/**
 * The editor: the rules of typing, the signs that close by themselves, the history, the keys of
 * every text field (the arrows, Home and End, Backspace, select all), the numbers of the lines,
 * the colors of the code, the pair of parentheses at the cursor, the checks as the learner types
 * (whose errors `explain` writes), the lines of a run that the screen shows, whose marks stand
 * in the margin before the numbers, with the breakpoints that the editor opening on a code gives
 * (`breakpoints`). A key is tried in the order of the list: Backspace takes a pair of signs
 * before it takes an indentation or a character, and Enter is ours before it is the one of
 * every text field. The selection and the cursor are drawn by the editor rather than
 * by the browser, so that they take our look. `label` names the code for a screen reader.
 *
 * The editor has the keys of typing alone. The shortcut of a command (Ctrl+Z, Ctrl+:, Alt+↑) is
 * heard by the screen, wherever the keyboard is on it, and run by its name (edits.ts): the
 * editor keeps the history and the sign of a comment that those commands read.
 */
export function editorSetup(label: string, explain: Explain): Extension {
	return [
		indentation,
		pairs,
		browserHistory,
		selectionLeaves,
		scrollStays,
		history(),
		comments,
		keymap.of([...pairKeys, ...indentationKeys, ...standardKeymap]),
		runLinesShown,
		margin,
		numbers,
		drawSelection(),
		dropCursor(),
		codeColors,
		matchingParentheses,
		checks(explain),
		EditorView.contentAttributes.of({ 'aria-label': label })
	];
}
