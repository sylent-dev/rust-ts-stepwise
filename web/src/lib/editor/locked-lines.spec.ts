import { type EditorState, Text, Transaction } from '@codemirror/state';
import { EditorView } from '@codemirror/view';
import { describe, expect, it } from 'vitest';
import { loadTestCore } from '#lib/core/test-support.ts';
import type { Edit } from './edit-names.ts';
import { applyEdit } from './edits.ts';
import {
	LIGHT_HOLD,
	litPadlocks,
	lockedLines,
	lockedStart,
	openingCursor,
	padlockLight,
	padlockLines,
	touchedPadlocks
} from './locked-lines.ts';
import { editorSetup } from './setup.ts';
import { explainByCode, press, pressedChange, shown, stateOf, type } from './test-support.ts';

loadTestCore();

/** The locked lines of Two sunny squares: its program, which calls the function to write. */
const LOCKED = 'square()\nrepeat 6:\n    forward()\nsquare()\n';

/** Its starting code: the comment of its task, then the locked lines. */
const STARTING = `# Write the function square() above these lines\n${LOCKED}`;

/** What a screen reader hears when a change is refused. */
const REFUSED = 'Locked line.';

/** The whole editor on a text, `|` at the cursor, the lines of `LOCKED` locked. */
function editor(marked: string) {
	return stateOf(marked, [editorSetup('Code', explainByCode), lockedLines(LOCKED, REFUSED)]);
}

/** The starting code with `|` placed after `before`, its first occurrence. */
function at(before: string, text = STARTING): string {
	const index = text.indexOf(before) + before.length;
	return `${text.slice(0, index)}|${text.slice(index)}`;
}

/** The state after an edit of the screen, or the same state when the edit does nothing. */
function edited(state: ReturnType<typeof editor>, edit: Edit) {
	let next = state;
	applyEdit(edit, {
		state,
		dispatch: (transaction) => {
			next = transaction.state;
		}
	});
	return next;
}

describe('the place of the locked lines', () => {
	it('is the start of their first line when the code ends with them whole', () => {
		expect(lockedStart(Text.of(STARTING.split('\n')), LOCKED)).toBe(
			STARTING.indexOf('\nsquare()') + 1
		);
		expect(lockedStart(Text.of(LOCKED.split('\n')), LOCKED)).toBe(0);
	});

	it('is nothing when a line of them changed, or when they are glued to a line above', () => {
		for (const text of [
			STARTING.replace('repeat 6', 'repeat 7'),
			`${STARTING}forward()\n`,
			STARTING.replace('lines\nsquare', 'linessquare')
		]) {
			expect(lockedStart(Text.of(text.split('\n')), LOCKED), text).toBeUndefined();
		}
	});

	it('opens the code with the cursor at the end of the line above them, or at the end of the code', () => {
		const doc = (text: string) => Text.of(text.split('\n'));
		expect(openingCursor(doc(STARTING), LOCKED)).toBe(STARTING.indexOf('\nsquare()'));
		expect(openingCursor(doc(LOCKED), LOCKED)).toBe(0);
		// A code that doesn't end with them, as one saved before its level locked them, and a code
		// without locked lines, end where the learner writes.
		const changed = STARTING.replace('repeat 6', 'repeat 7');
		expect(openingCursor(doc(changed), LOCKED)).toBe(changed.length);
		expect(openingCursor(doc('# Paint\nforward()\n'), undefined)).toBe(18);
	});

	it('gives a padlock to each locked line, not to the empty line after them', () => {
		expect(padlockLines(Text.of(STARTING.split('\n')), LOCKED)).toEqual([2, 3, 4, 5]);
		expect(padlockLines(Text.of(['a', 'b']), 'b')).toEqual([2]);
		expect(padlockLines(Text.of(['a', 'b']), 'c')).toEqual([]);
	});
});

describe('a code with locked lines', () => {
	it('is written above them', () => {
		const typed = type(press(editor(at('lines')), 'Enter'), 'forward()');
		expect(typed.doc.toString()).toBe(STARTING.replace('lines\n', 'lines\nforward()\n'));
		expect(litPadlocks(typed)).toEqual([]);
		// The first line too: the locked lines go down whole.
		const first = press(editor(`|${LOCKED}`), 'Enter');
		expect(first.doc.toString()).toBe(`\n${LOCKED}`);
	});

	it('refuses a character on a locked line, and lights its padlock', () => {
		const state = editor(at('repeat 6:'));
		const refused = type(state, 'x');
		expect(shown(refused)).toBe(shown(state));
		expect(litPadlocks(refused)).toEqual([3]);
	});

	it('refuses a key that would join the first locked line to the line above', () => {
		const state = editor(at('lines\n'));
		const refused = press(state, 'Backspace');
		expect(shown(refused)).toBe(shown(state));
		expect(litPadlocks(refused)).toEqual([2]);
		// An empty line above goes, the locked lines staying whole.
		const empty = press(
			editor(at('lines\n\n', STARTING.replace('lines\n', 'lines\n\n'))),
			'Backspace'
		);
		expect(empty.doc.toString()).toBe(STARTING);
	});

	it('refuses a line after them, and lights every padlock on the empty line below them', () => {
		const end = press(editor(at('forward()\nsquare()')), 'Enter');
		expect(end.doc.toString()).toBe(STARTING);
		expect(litPadlocks(end)).toEqual([5]);
		const below = type(editor(`${STARTING}|`), 'forward()');
		expect(below.doc.toString()).toBe(STARTING);
		expect(litPadlocks(below)).toEqual([2, 3, 4, 5]);
	});

	it('refuses a change of a selection over them whole, and lights the lines it touches', () => {
		const all = editor(`|${STARTING}|`);
		const erased = press(all, 'Backspace');
		expect(shown(erased)).toBe(shown(all));
		expect(litPadlocks(erased)).toEqual([2, 3, 4, 5]);
		const indented = press(editor(at('lines\nsq')), 'Tab');
		expect(indented.doc.toString()).toBe(STARTING);
	});

	it('refuses the commands of the screen that would change them', () => {
		const commented = edited(editor(at('repeat')), 'comment-lines');
		expect(commented.doc.toString()).toBe(STARTING);
		expect(litPadlocks(commented)).toEqual([3]);
		// The line of the task going down would land among them.
		const moved = edited(editor(at('# Write')), 'move-line-down');
		expect(moved.doc.toString()).toBe(STARTING);
		expect(litPadlocks(moved)).toEqual([2]);
	});

	it('says to a screen reader why nothing changed', () => {
		const said = (marked: string, key: string) =>
			pressedChange(editor(marked), key)
				?.effects.filter((effect) => effect.is(EditorView.announce))
				.map((effect) => effect.value);
		expect(said(at('repeat 6:'), 'Backspace')).toEqual([REFUSED]);
		expect(said(at('lines'), 'Backspace')).toEqual([]);
	});

	it('puts out its padlocks as the code changes', () => {
		const lit = type(editor(at('repeat 6:')), 'x');
		expect(litPadlocks(lit)).toEqual([3]);
		const changed = type(lit.update({ selection: { anchor: 3 } }).state, 'x');
		expect(litPadlocks(changed)).toEqual([]);
	});

	it('is free when it no longer ends with them, as a code saved before they were locked', () => {
		const saved = editor(at('repeat ', STARTING.replace('repeat 6', 'repeat 5')));
		const typed = type(saved, '1');
		expect(typed.doc.toString()).toBe(STARTING.replace('repeat 6', 'repeat 15'));
		expect(padlockLines(typed.doc, LOCKED)).toEqual([]);
	});

	it('undoes what was written above them', () => {
		const typed = type(editor(at('lines')), ' here');
		const undone = edited(typed, 'undo');
		expect(undone.doc.toString()).toBe(STARTING);
	});

	it('keeps the lines replaced whole above them apart from them, in one step', () => {
		// A triple click, or Shift+↓ from the start of the line, selects it with its line break.
		const selected = editor(`|${STARTING.slice(0, STARTING.indexOf('\nsquare()') + 1)}|${LOCKED}`);
		const typed = type(selected, 'f');
		expect(shown(typed)).toBe(`f|\n${LOCKED}`);
		expect(litPadlocks(typed)).toEqual([]);
		expect(edited(typed, 'undo').doc.toString()).toBe(STARTING);
		const pasted = selected.update(selected.replaceSelection('forward()\nforward()')).state;
		expect(pasted.doc.toString()).toBe(`forward()\nforward()\n${LOCKED}`);
	});

	it('keeps a line break before them when a text takes the place of the one before them', () => {
		// The end of the line of the task selected with its line break, then typed over.
		const end = type(editor(`# Write the |function square() above these lines\n|${LOCKED}`), 'x');
		expect(shown(end)).toBe(`# Write the x|\n${LOCKED}`);
		// The line break alone.
		const lineBreak = type(editor(STARTING.replace('lines\n', 'lines|\n|')), 'x');
		expect(lineBreak.doc.toString()).toBe(STARTING.replace('lines\n', 'linesx\n'));
		// Taken away without a text, it is refused: the line above would join them.
		const erased = press(editor(STARTING.replace('lines\n', 'lines|\n|')), 'Backspace');
		expect(erased.doc.toString()).toBe(STARTING);
		expect(litPadlocks(erased)).toEqual([2]);
	});

	it('redoes what was written above them after a change refused', () => {
		const typed = type(editor(at('lines')), ' here');
		const undone = edited(typed, 'undo');
		const refused = type(
			undone.update({ selection: { anchor: STARTING.indexOf('repeat') } }).state,
			'x'
		);
		expect(refused.doc.toString()).toBe(STARTING);
		expect(edited(refused, 'redo').doc.toString()).toBe(typed.doc.toString());
	});

	it('goes on with the light of padlocks that hold their amber, and lights them again once they fade', () => {
		/** The state after `x` typed at the cursor, at this time. */
		const typedAt = (state: EditorState, time: number) =>
			state.update(state.replaceSelection('x'), { annotations: Transaction.time.of(time) }).state;
		const once = typedAt(editor(at('repeat 6:')), 1000);
		expect(padlockLight(once)).toEqual({ lines: [3], light: 1, since: 1000 });
		// A key held down repeats within the hold: the light goes on.
		const held = typedAt(once, 1000 + LIGHT_HOLD - 1);
		expect(padlockLight(held)).toBe(padlockLight(once));
		// Once it fades, a new try lights it again.
		const again = typedAt(held, 1000 + LIGHT_HOLD);
		expect(padlockLight(again)).toEqual({ lines: [3], light: 2, since: 1000 + LIGHT_HOLD });
		// Another padlock starts a new light at once.
		const other = typedAt(
			again.update({ selection: { anchor: STARTING.indexOf('    forward') } }).state,
			1000 + LIGHT_HOLD + 1
		);
		expect(padlockLight(other)).toEqual({ lines: [4], light: 3, since: 1000 + LIGHT_HOLD + 1 });
	});
});

describe('the padlocks that a change refused lights', () => {
	const state = editor(at('lines'));
	const { doc } = state;
	// The change as the learner asked for it, before the filter refuses it.
	const touched = (from: number, to: number) =>
		touchedPadlocks(state.update({ changes: { from, to }, filter: false }), LOCKED);

	it('are those of the lines that it changes', () => {
		expect(touched(doc.line(3).from + 2, doc.line(3).from + 4)).toEqual([3]);
		expect(touched(doc.line(3).from, doc.line(4).to)).toEqual([3, 4]);
	});

	it('are both lines of a join, from either side of the line break', () => {
		// Backspace at the start of line 4, Delete at the end of line 3.
		expect(touched(doc.line(3).to, doc.line(4).from)).toEqual([3, 4]);
		// Backspace at the start of line 2, joining it to the line of the task.
		expect(touched(doc.line(1).to, doc.line(2).from)).toEqual([2]);
	});

	it('leave out the line after a line cut whole with its line break', () => {
		expect(touched(doc.line(3).from, doc.line(4).from)).toEqual([3]);
	});

	it('are every padlock when it touches none, below them', () => {
		expect(touched(doc.length, doc.length)).toEqual([2, 3, 4, 5]);
	});
});
