// Ctrl+click on a word of the code, Cmd+click on a computer of Apple (see Code editor in
// specs.md), as in a code editor: holding the key underlines the word under the pointer when it
// leads somewhere, under a hand, and a click there follows it. The editor doesn't know where a
// word leads: the screen says it and follows it (`CodeLinks`), and gives the editor this part, as
// it gives it the command menu.

import {
	type EditorState,
	type Extension,
	StateEffect,
	StateField,
	type Text
} from '@codemirror/state';
import { Decoration, type DecorationSet, EditorView, ViewPlugin } from '@codemirror/view';
import type { Platform } from '#lib/platform.ts';
import { type LinePlace, linePlaceOf } from './cursor.ts';

/** A word of the code that leads somewhere: its stretch, offsets of the code. */
export interface CodeLink {
	readonly from: number;
	readonly to: number;
}

/** Where the words of the code lead, as the screen says it, and what following one does. */
export interface CodeLinks<Link extends CodeLink> {
	/**
	 * The word that holds the character at `place`, when it leads somewhere; `code` is the whole
	 * code, whose offsets `place` gives.
	 */
	find(code: string, place: LinePlace): Link | undefined;
	/** Follows a word clicked with the key held, the code holding the keyboard. */
	follow(link: Link): void;
}

/** What an event of the mouse or of the keyboard says of the keys held. */
export type HeldKeys = Pick<MouseEvent, 'ctrlKey' | 'metaKey' | 'shiftKey' | 'altKey'>;

/**
 * Whether the key that follows a word is held, alone: Cmd on a computer of Apple, where Ctrl and a
 * click opens the menu of the right button; Ctrl on any other. With Shift too, a click selects up
 * to the pointer, as without the key.
 */
export function holdsLinkKey(held: HeldKeys, platform: Platform): boolean {
	const [main, other] =
		platform === 'mac' ? [held.metaKey, held.ctrlKey] : [held.ctrlKey, held.metaKey];
	return main && !other && !held.shiftKey && !held.altKey;
}

/** Underlines a word, or takes the underline away (`null`). */
const underline = StateEffect.define<CodeLink | null>();

const LINK_MARK = Decoration.mark({ class: 'code-link' });

/**
 * The underline of the word under the pointer while the key is held, as the part below says it;
 * taken away as the code changes, which moves the words.
 */
const underlined = StateField.define<DecorationSet>({
	create: () => Decoration.none,
	update(marks, transaction) {
		for (const effect of transaction.effects) {
			if (effect.is(underline)) {
				const link = effect.value;
				return link ? Decoration.set([LINK_MARK.range(link.from, link.to)]) : Decoration.none;
			}
		}
		return transaction.docChanged ? Decoration.none : marks;
	},
	provide: (field) => EditorView.decorations.from(field)
});

/** The word underlined in a state, if any. */
function underlinedIn(state: EditorState): CodeLink | undefined {
	let found: CodeLink | undefined;
	state.field(underlined, false)?.between(0, state.doc.length, (from, to) => {
		found = { from, to };
	});
	return found;
}

/** A place of the window. */
interface Point {
	readonly x: number;
	readonly y: number;
}

/**
 * The character of the code under the pointer, an offset of the document: the one whose drawing
 * holds the point across, on the whole height of its line, its spacing included, as a click finds
 * its line; never the last one of a line for a point past its end, nor one of the last line for a
 * point under it, nor a line break.
 */
function characterAt(view: EditorView, point: Point): number | undefined {
	const found = view.posAndSideAtCoords(point);
	if (!found) return undefined;
	const at = found.assoc > 0 ? found.pos : found.pos - 1;
	const { doc } = view.state;
	if (at < 0 || at >= doc.lineAt(at).to) return undefined;
	const start = view.coordsAtPos(at, 1);
	const end = view.coordsAtPos(at + 1, -1);
	if (!start || !end) return undefined;
	// The coordinates of a character are those of its letters, shorter than its line: CodeMirror
	// places the lines themselves.
	const line = view.lineBlockAt(at);
	const top = view.documentTop + line.top;
	const holds =
		point.x >= start.left && point.x <= end.right && point.y >= top && point.y < top + line.height;
	return holds ? at : undefined;
}

/**
 * Ctrl+click on the words of the code, which `links` says where they lead and follows, on this
 * computer (`platform`): the word under the pointer is underlined while the key is held, the
 * pointer a hand over it, and a press of the main button there follows it, the code taking the
 * keyboard, its cursor left where it was; anywhere else, a press with the key held is a click. The
 * key is heard wherever the keyboard is on the page, so that it underlines a word under the pointer
 * as soon as it goes down, with the keyboard in the drawer too: never as a shortcut, which the
 * screen alone hears (screen-shortcuts.svelte), only to know whether it is held.
 */
export function codeLinks<Link extends CodeLink>(
	links: CodeLinks<Link>,
	platform: Platform
): Extension {
	const plugin = ViewPlugin.fromClass(
		class {
			/** The pointer over the code; nothing once it has left. */
			pointer: Point | undefined;
			/** Whether the key is held, alone, as the last event said. */
			held = false;
			/** The last character looked up, in its document, and the word found there. */
			last: { doc: Text; at: number; link: Link | undefined } | undefined;
			readonly view: EditorView;
			readonly window: Window | null;

			constructor(view: EditorView) {
				this.view = view;
				this.window = view.dom.ownerDocument.defaultView;
				this.window?.addEventListener('keydown', this.heard, true);
				this.window?.addEventListener('keyup', this.heard, true);
				this.window?.addEventListener('blur', this.left);
			}

			destroy(): void {
				this.window?.removeEventListener('keydown', this.heard, true);
				this.window?.removeEventListener('keyup', this.heard, true);
				this.window?.removeEventListener('blur', this.left);
			}

			/** The word that leads somewhere under a point of the window, if any. */
			linkAt(point: Point): Link | undefined {
				const at = characterAt(this.view, point);
				if (at === undefined) return undefined;
				const { doc } = this.view.state;
				// The pointer moves a few pixels at a time: the same character finds the same word.
				if (this.last?.doc !== doc || this.last.at !== at) {
					this.last = { doc, at, link: links.find(doc.toString(), linePlaceOf(doc, at)) };
				}
				return this.last.link;
			}

			/**
			 * Underlines the word under the pointer while the key is held, and nothing else. A change
			 * of the code takes the underline away (`underlined`): the next move of the pointer, or of
			 * the code under it, finds the word again.
			 */
			refresh(): void {
				const link = this.held && this.pointer ? this.linkAt(this.pointer) : undefined;
				const shown = underlinedIn(this.view.state);
				if (link?.from === shown?.from && link?.to === shown?.to) return;
				this.view.dispatch({
					effects: underline.of(link ? { from: link.from, to: link.to } : null)
				});
			}

			/** A key goes down or up, anywhere on the page: the key held, or another with it. */
			readonly heard = (event: KeyboardEvent) => {
				const held = holdsLinkKey(event, platform);
				if (held === this.held) return;
				this.held = held;
				this.refresh();
			};

			/** The page loses the keyboard: the key may come up elsewhere, unheard. */
			readonly left = () => {
				this.held = false;
				this.refresh();
			};

			moved(event: MouseEvent): void {
				this.pointer = { x: event.clientX, y: event.clientY };
				this.held = holdsLinkKey(event, platform);
				this.refresh();
			}

			out(): void {
				this.pointer = undefined;
				this.refresh();
			}

			/** A press of the main button with the key held, on a word that leads: it follows it. */
			pressed(event: MouseEvent): boolean {
				if (event.button !== 0 || !holdsLinkKey(event, platform)) return false;
				const link = this.linkAt({ x: event.clientX, y: event.clientY });
				if (!link) return false;
				event.preventDefault();
				this.view.focus();
				links.follow(link);
				return true;
			}
		},
		{
			eventHandlers: {
				mousemove(event) {
					this.moved(event);
				},
				mouseleave() {
					this.out();
				},
				mousedown(event) {
					return this.pressed(event);
				},
				// The code scrolls under a pointer that stays (the wheel with Cmd held, Ctrl+End, the
				// jump to a declaration out of view): the word under it changes.
				scroll() {
					this.refresh();
				}
			}
		}
	);
	return [underlined, plugin];
}
