// The checks as the learner types (see Checks before running and Code editor in specs.md): the
// errors that the core finds, under a wave, and the lines longer than 80 characters, under dots,
// as advice; each says its sentences under the pointer. The core checks the text of the document
// of the editor, so its places are those of the editor (see Positions in
// docs/technical-choices.md).

import {
	type EditorState,
	type Extension,
	Facet,
	type Range,
	StateEffect,
	StateField,
	type Text
} from '@codemirror/state';
import {
	Decoration,
	type DecorationSet,
	EditorView,
	hoverTooltip,
	ViewPlugin,
	type ViewUpdate,
	WidgetType
} from '@codemirror/view';
import { check, type ProgramError } from '#lib/core/core.ts';
import { t } from '#lib/i18n.ts';

/**
 * A link of a note to the place of the manual that explains it, as the screen writes it: its
 * address, the tab of the browser that it opens, its text, and what a screen reader hears after
 * its text, never shown.
 */
export interface NoteLink {
	readonly href: string;
	readonly target: string;
	readonly text: string;
	readonly said: string;
}

/**
 * What the editor says of a stretch it underlines: one sentence in extra-bold, maybe after the
 * family of its error (`NameError`), maybe a rule, and maybe a link to the manual under them.
 */
export interface Note {
	readonly family?: string;
	readonly title: string;
	readonly rule?: string;
	readonly link?: NoteLink;
}

/**
 * What the screen gives the editor to say of its underlines, from the messages of the errors and
 * the places of the manual, which the editor doesn't know.
 */
export interface Explain {
	/** Writes the sentences of an error of the checks, and its link. */
	readonly error: (error: ProgramError) => Note;
	/** The link of the advice of a long line, whose sentence the editor writes. */
	readonly longLine?: NoteLink;
}

/** A stretch of the document that the editor underlines, and what it says there. */
export interface Underline {
	/** Its start, an offset of the document. */
	readonly from: number;
	/** Its end: `from` itself for a place between two characters, where something is missing. */
	readonly to: number;
	/** An error of the checks; or a line too long, as advice: the program still runs. */
	readonly kind: 'error' | 'long-line';
	readonly note: Note;
}

/** The longest line that reads well, in characters; the thin line of the editor stands after it. */
export const LINE_LENGTH = 80;

/**
 * The time that the checks wait after the last change, in milliseconds: a word being typed isn't
 * underlined at each key, and the underlines follow the code a moment after the learner stops.
 * Tuned by eye, as no motion of the design system is a wait.
 */
const CHECK_DELAY = 500;

/** The offset after the first `count` characters of a text, or nothing when it has no more. */
function offsetAfter(text: string, count: number): number | undefined {
	let offset = 0;
	let seen = 0;
	for (const character of text) {
		if (seen === count) return offset;
		seen += 1;
		offset += character.length;
	}
	return undefined;
}

/**
 * The lines longer than `LINE_LENGTH` characters, from their first character too many: counted as
 * the learner and the core count, an emoji or an accent being one character.
 */
function longLines(document: Text, link: NoteLink | undefined): Underline[] {
	const title = t('editor-long-line', { length: LINE_LENGTH });
	const note: Note = link ? { title, link } : { title };
	const found: Underline[] = [];
	for (let number = 1; number <= document.lines; number += 1) {
		const line = document.line(number);
		const start = offsetAfter(line.text, LINE_LENGTH);
		if (start !== undefined) {
			found.push({ from: line.from + start, to: line.to, kind: 'long-line', note });
		}
	}
	return found;
}

/** What the editor underlines in a document: the errors of the checks, then the lines too long. */
export function underlinesOf(document: Text, explain: Explain): Underline[] {
	const errors = check(document.toString()).map((error): Underline => ({
		from: error.span.from,
		to: error.span.to,
		kind: 'error',
		note: explain.error(error)
	}));
	return [...errors, ...longLines(document, explain.longLine)];
}

/** The place of an error where something is missing: a wave one character wide, after it. */
class MissingMark extends WidgetType {
	override eq(): boolean {
		return true;
	}

	toDOM(): HTMLElement {
		const mark = document.createElement('span');
		mark.className = 'underline-missing error-wave';
		return mark;
	}
}

const MISSING = new MissingMark();

/**
 * What each underline drawn says, by its mark. A mark keeps its object when the editor moves it
 * with the text, so the note follows it until the next check.
 */
const NOTES = new WeakMap<Decoration, Note>();

/** The marks of the errors, among those of the lines too long: the number of errors counts them. */
const ERRORS = new WeakSet<Decoration>();

function markOf({ from, to, kind, note }: Underline): Range<Decoration> {
	const mark =
		from === to
			? Decoration.widget({ widget: MISSING, side: 1 })
			: Decoration.mark({
					class: kind === 'error' ? 'underline-error error-wave' : 'underline-long'
				});
	NOTES.set(mark, note);
	if (kind === 'error') ERRORS.add(mark);
	return mark.range(from, to);
}

/** The explanation that the screen gives the editor. */
const explainer = Facet.define<Explain, Explain | undefined>({
	combine: (values) => values[0]
});

/**
 * Asks the editor to check its code again at once, as it does by itself a moment after the last
 * change.
 */
export const checkAgain = StateEffect.define();

function underlinesIn(state: EditorState): DecorationSet {
	const explain = state.facet(explainer);
	if (!explain) return Decoration.none;
	return Decoration.set(underlinesOf(state.doc, explain).map(markOf), true);
}

/**
 * The underlines of the code: checked as soon as the editor opens, then moved with the text at
 * each change, and checked again when asked.
 */
const underlines = StateField.define<DecorationSet>({
	create: underlinesIn,
	update(drawn, transaction) {
		if (transaction.effects.some((effect) => effect.is(checkAgain))) {
			return underlinesIn(transaction.state);
		}
		return transaction.docChanged ? drawn.map(transaction.changes) : drawn;
	},
	// At the bottom of the order of the marks, so that another mark over the same letters (a color
	// of the code, the pair of parentheses) is drawn inside it, and the stretch of an underline stays
	// one piece: each piece would start its wave again.
	provide: (field) => EditorView.outerDecorations.from(field)
});

/**
 * The number of errors that the waves show, which the status bar of the screen writes: it
 * changes with them, a moment after the last change, and when a change takes the stretch of a
 * wave away. Nothing in an editor without the checks.
 */
export function errorCount(state: EditorState): number {
	let count = 0;
	state.field(underlines, false)?.between(0, state.doc.length, (_from, _to, mark) => {
		if (ERRORS.has(mark)) count += 1;
	});
	return count;
}

/** Checks the code again once it hasn't changed for `CHECK_DELAY`. */
const scheduler = ViewPlugin.fromClass(
	class {
		private timer: ReturnType<typeof setTimeout> | undefined;
		private readonly view: EditorView;

		constructor(view: EditorView) {
			this.view = view;
		}

		update(update: ViewUpdate): void {
			if (!update.docChanged) return;
			clearTimeout(this.timer);
			this.timer = setTimeout(() => {
				this.view.dispatch({ effects: checkAgain.of(null) });
			}, CHECK_DELAY);
		}

		destroy(): void {
			clearTimeout(this.timer);
		}
	}
);

/** What the underlines say at a place of the document, and the stretch they cover together. */
export interface NotesAt {
	readonly from: number;
	readonly to: number;
	readonly notes: readonly Note[];
}

/**
 * What the underlines under the pointer say: those whose stretch holds the place, on the side
 * of it where the pointer is (`side`, -1 before it, 1 after it), and the marks of what is
 * missing at the place itself.
 */
export function notesAt(state: EditorState, place: number, side: -1 | 1): NotesAt | undefined {
	const notes: Note[] = [];
	let from = place;
	let to = place;
	state.field(underlines).between(place, place, (start, end, mark) => {
		const holds =
			start === end
				? start === place
				: (start < place || (start === place && side > 0)) &&
					(end > place || (end === place && side < 0));
		const note = NOTES.get(mark);
		if (!holds || !note) return;
		notes.push(note);
		from = Math.min(from, start);
		to = Math.max(to, end);
	});
	return notes.length > 0 ? { from, to, notes } : undefined;
}

/**
 * The link of a note: the manual opens in a tab of its own, which a screen reader hears, and the
 * keyboard stays in the code.
 */
function linkOf({ href, target, text, said }: NoteLink): HTMLElement {
	const link = document.createElement('a');
	link.className = 'error-link';
	link.href = href;
	link.target = target;
	const heard = document.createElement('span');
	heard.className = 'said';
	heard.textContent = said;
	link.append(text, heard);
	link.addEventListener('mousedown', (event) => {
		event.preventDefault();
	});
	return link;
}

/**
 * The tip of the underlines under the pointer: each note, its sentence in extra-bold first, after
 * the family of its error, as the console writes it (`NameError: No function is named foward.`),
 * then its rule and its link to the manual, each on a line of its own.
 */
function tipOf(notes: readonly Note[]): HTMLElement {
	const tip = document.createElement('div');
	tip.className = 'underline-tip';
	for (const { family, title, rule, link } of notes) {
		const note = document.createElement('p');
		const heading = document.createElement('span');
		heading.className = 'underline-title';
		if (family !== undefined) {
			const named = document.createElement('span');
			named.className = 'error-family';
			named.textContent = `${family}:`;
			heading.append(named, ' ');
		}
		const strong = document.createElement('strong');
		strong.textContent = title;
		heading.append(strong);
		note.append(heading);
		if (rule !== undefined) {
			const sentence = document.createElement('span');
			sentence.textContent = rule;
			note.append(sentence);
		}
		if (link) note.append(linkOf(link));
		tip.append(note);
	}
	return tip;
}

/**
 * Shows what the underlines say under the pointer, under the line; hidden at a change, and at the
 * next check, which replaces what the underlines moved with the text said.
 */
const tips = hoverTooltip(
	(view, place, side) => {
		const found = notesAt(view.state, place, side);
		if (!found) return null;
		return {
			pos: found.from,
			end: found.to,
			above: false,
			create: () => ({ dom: tipOf(found.notes) })
		};
	},
	{
		hideOnChange: true,
		hideOn: (transaction) => transaction.effects.some((effect) => effect.is(checkAgain))
	}
);

/**
 * The checks as the learner types: what the core finds wrong, and the lines too long, each
 * underlined with what it says under the pointer. `explain` writes the sentences of an error and
 * the links to the manual.
 */
export function checks(explain: Explain): Extension {
	return [explainer.of(explain), underlines, scheduler, tips];
}
