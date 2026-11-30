// The locked lines of a starting code (see Code editor in specs.md): the code of a level that
// locks its last lines always ends with them, as they are written, and the learner writes above
// them alone. A change after which the code no longer ends with them is refused whole, whatever
// asks for it (a key, a paste, a command): the rule is held on the text, rather than on the keys,
// so that a way to write that a later step adds can't forget it. Undo and Redo skip the filters
// (`filter: false` in `@codemirror/commands`): they keep to the rule all the same, since the
// history holds only the changes that it let through. Lines replaced whole just above them, their
// last line break with them, keep a line break before them, as the learner meant. A padlock stands
// beside each locked line, in a column of its own after the numbers. A change refused lights the
// padlocks of the lines it touches, and every padlock when it touches none, below them; a click
// on a locked line or on its padlock lights that padlock. A screen reader hears why the code
// didn't change.

import {
	EditorState,
	type Extension,
	RangeSet,
	StateEffect,
	StateField,
	type Text,
	type Transaction
} from '@codemirror/state';
import { type BlockInfo, EditorView, GutterMarker, gutter } from '@codemirror/view';
import { mount, unmount } from 'svelte';
import Icon from '#lib/icon.svelte';

/**
 * Where the locked lines `locked` start in `doc`: the offset of their first line, when `doc` ends
 * with them, whole lines as they are written; nothing when it doesn't, as a code saved before a
 * later version of its level locked these lines.
 */
export function lockedStart(doc: Text, locked: string): number | undefined {
	const start = doc.length - locked.length;
	if (start < 0 || doc.sliceString(start) !== locked) return undefined;
	return start === 0 || doc.sliceString(start - 1, start) === '\n' ? start : undefined;
}

/**
 * The numbers of the lines that show a padlock, in order: each locked line, but the empty line
 * after their last line break, which has nothing to lock. None while `doc` doesn't end with them.
 */
export function padlockLines(doc: Text, locked: string): number[] {
	const start = lockedStart(doc, locked);
	if (start === undefined) return [];
	const first = doc.lineAt(start).number;
	const last = doc.lineAt(locked.endsWith('\n') ? doc.length - 1 : doc.length).number;
	return Array.from({ length: last - first + 1 }, (_, index) => first + index);
}

/** The padlocks lit, and the number of the light, which each new one changes. */
export interface Lit {
	readonly lines: readonly number[];
	readonly light: number;
}

/** Lights the padlocks of these lines. */
const light = StateEffect.define<readonly number[]>();

/** Puts out the light of this number, once it has faded; a newer light stays. */
const lightOut = StateEffect.define<number>();

/** Whether two lists of lines are the same lines, in the same order. */
const sameLines = (first: readonly number[], second: readonly number[]) =>
	first.length === second.length && first.every((line, index) => line === second[index]);

/**
 * The padlocks lit. A change of the code puts them out: their lines may have moved. A light on
 * the padlocks still lit goes on rather than starting again, so that a key held down, which
 * repeats every few frames, makes them pop once a light rather than shake.
 */
const lit = StateField.define<Lit>({
	create: () => ({ lines: [], light: 0 }),
	update(value, transaction) {
		let next = transaction.docChanged ? { lines: [], light: value.light } : value;
		for (const effect of transaction.effects) {
			if (effect.is(light)) {
				if (!sameLines(effect.value, next.lines)) {
					next = { lines: effect.value, light: next.light + 1 };
				}
			} else if (effect.is(lightOut) && effect.value === next.light) {
				next = { lines: [], light: next.light };
			}
		}
		return next;
	}
});

/** The light of the padlocks in `state`: the lines whose padlock is lit, and its number. */
export function padlockLight(state: EditorState): Lit {
	return state.field(lit, false) ?? { lines: [], light: 0 };
}

/** The numbers of the lines whose padlock is lit, in `state`. */
export function litPadlocks(state: EditorState): readonly number[] {
	return padlockLight(state).lines;
}

/**
 * Whether the stretch from `from` to `to` of `doc` touches `line`: it holds a part of it, or
 * reaches one of its ends. A stretch that ends at the start of the line touches it only when it
 * starts within the line above, joining the two: whole lines taken away above it leave it as it
 * is, as a line cut with its line break.
 */
function touches(doc: Text, from: number, to: number, line: { from: number; to: number }): boolean {
	if (from < to && to === line.from) return from > doc.lineAt(from).from;
	return line.from <= to && from <= line.to;
}

/**
 * The padlocks that a change refused lights: those of the locked lines that it touches, and
 * every padlock when it touches none of them.
 */
export function touchedPadlocks(transaction: Transaction, locked: string): number[] {
	const { doc } = transaction.startState;
	const lines = padlockLines(doc, locked);
	const touched = new Set<number>();
	transaction.changes.iterChangedRanges((from, to) => {
		for (const number of lines) {
			if (touches(doc, from, to, doc.line(number))) touched.add(number);
		}
	});
	return touched.size > 0 ? lines.filter((number) => touched.has(number)) : lines;
}

/**
 * Whether a change replaces lines just above the locked lines, the line break before them
 * included, with a text: the learner selected those lines whole (a triple click, Shift+↓) and
 * typed over them. The locked lines stay as they are, but glued to the text typed.
 */
function replacesLinesAbove(transaction: Transaction, start: number): boolean {
	let replaces = false;
	transaction.changes.iterChanges((fromA, toA, _fromB, _toB, inserted) => {
		if (fromA < start && toA === start && inserted.length > 0) replaces = true;
	});
	return replaces;
}

/** The icons drawn in the column of the padlocks, each by its box, to take it away with it. */
const drawn = new WeakMap<Node, ReturnType<typeof mount>>();

/**
 * The padlock of a locked line, lit by the light of its number, or not lit (0). Its box plays
 * the light (`lit`, in the style of the editor), then puts it out once it has faded, so that a
 * padlock drawn again, as its line scrolls back into view, doesn't play it twice.
 */
class Padlock extends GutterMarker {
	readonly #light: number;

	constructor(light: number) {
		super();
		this.#light = light;
	}

	override eq(other: GutterMarker): boolean {
		return other instanceof Padlock && other.#light === this.#light;
	}

	override toDOM(view: EditorView): Node {
		const box = document.createElement('span');
		box.className = this.#light > 0 ? 'padlock lit' : 'padlock';
		drawn.set(box, mount(Icon, { target: box, props: { name: 'padlock', size: 14 } }));
		if (this.#light > 0) {
			const number = this.#light;
			box.addEventListener('animationend', (event) => {
				if (event.target === box && event.animationName === 'padlock-fade') {
					view.dispatch({ effects: lightOut.of(number) });
				}
			});
		}
		return box;
	}

	override destroy(dom: Node): void {
		const icon = drawn.get(dom);
		drawn.delete(dom);
		if (icon) void unmount(icon);
	}
}

/** A padlock not lit, the same for every line. */
const PADLOCK = new Padlock(0);

/**
 * The locked lines of the code, `locked`, as the level gives them: the change that would touch
 * them refused, their padlocks, and their light. `refused` is what a screen reader hears when
 * a change is refused.
 */
export function lockedLines(locked: string, refused: string): Extension {
	const keeps = EditorState.transactionFilter.of((transaction) => {
		if (!transaction.docChanged) return transaction;
		const { startState, newDoc } = transaction;
		const start = lockedStart(startState.doc, locked);
		// A code that doesn't end with them, saved before the level locked them, stays free.
		if (start === undefined) return transaction;
		if (lockedStart(newDoc, locked) !== undefined) return transaction;
		// Lines replaced whole above them: a line break keeps them apart, in the same step of
		// the history, the cursor staying after the text typed.
		const glued = newDoc.length - locked.length;
		if (
			glued >= 0 &&
			replacesLinesAbove(transaction, start) &&
			newDoc.sliceString(glued) === locked
		) {
			return [transaction, { changes: { from: glued, insert: '\n' }, sequential: true }];
		}
		return {
			effects: [light.of(touchedPadlocks(transaction, locked)), EditorView.announce.of(refused)]
		};
	});
	// A click of the main button alone, which leaves the cursor on a locked line: Ctrl+click and
	// a selection, which lead to a definition or copy, light nothing; nor do the arrows.
	const clicks = EditorView.domEventObservers({
		click(event, view) {
			if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) {
				return;
			}
			const { main } = view.state.selection;
			if (!main.empty) return;
			const line = view.state.doc.lineAt(main.head).number;
			if (padlockLines(view.state.doc, locked).includes(line)) {
				view.dispatch({ effects: light.of([line]) });
			}
		}
	});
	// A press on a padlock lights it, as a click on its line does; the keyboard and the cursor stay
	// where they were.
	const pressed = (view: EditorView, block: BlockInfo, event: Event): boolean => {
		if (!(event instanceof MouseEvent) || event.button !== 0) return false;
		const line = view.state.doc.lineAt(block.from).number;
		if (padlockLines(view.state.doc, locked).includes(line)) {
			view.dispatch({ effects: light.of([line]) });
		}
		return true;
	};
	const padlocks = gutter({
		class: 'padlocks',
		domEventHandlers: { mousedown: pressed },
		markers: (view) => {
			const { doc } = view.state;
			const { lines, light: number } = view.state.field(lit);
			return RangeSet.of(
				padlockLines(doc, locked).map((line) =>
					(lines.includes(line) ? new Padlock(number) : PADLOCK).range(doc.line(line).from)
				)
			);
		}
	});
	return [lit, keeps, clicks, padlocks];
}
