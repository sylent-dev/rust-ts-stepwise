// A section of the manual as the page draws it (see Manual in specs.md): its title, its lead, its
// parts, each with its entries, and what they say. It knows nothing of the Markdown its file is
// written in, which read-section.ts reads into it.

import type { DrawingName } from './drawings.ts';

/** A place of the manual that a link leads to: a section, by its name, and an anchor in it. */
export interface ManualPlace {
	/** The name of the section, as its address writes it: `commands`. */
	readonly section: string;
	/** The anchor of a part or of an entry, as the address writes it after `#`: `forward`. */
	readonly anchor?: string;
}

/**
 * A piece of a sentence: a text, a word of code, a stress, a link to a place of the manual, or, in
 * a cell of a table alone, the end of a line, so that what follows starts the next one.
 */
export type Inline =
	| { readonly kind: 'text'; readonly text: string }
	| { readonly kind: 'code'; readonly text: string }
	| { readonly kind: 'strong'; readonly children: readonly Inline[] }
	| { readonly kind: 'emphasis'; readonly children: readonly Inline[] }
	| { readonly kind: 'link'; readonly to: ManualPlace; readonly children: readonly Inline[] }
	| { readonly kind: 'break' };

/**
 * An example: its code, and the map where it plays, written as a map of the sandbox. How it ends,
 * which the tests hold: `ends`, on its last line; `endless`, never, on purpose, which ■ alone
 * stops (*A program that never ends*); `fails`, on an error while it runs, on purpose (the
 * examples of *Errors*). One that the checks refuse, on purpose, never plays and has no map
 * (`refused`).
 */
export type Example = PlayedExample | RefusedExample;

/** An example that plays on its map. */
export interface PlayedExample {
	readonly end: 'ends' | 'endless' | 'fails';
	readonly code: string;
	/** The fields of the map, as the core reads them (`Sandbox.fromMap`). */
	readonly map: string;
}

/** An example that the checks refuse, on purpose: no map, since nothing moves. */
export interface RefusedExample {
	readonly end: 'refused';
	readonly code: string;
}

/** A column of a table: its heading, and whether it holds a result. */
export interface Column {
	readonly title: readonly Inline[];
	/**
	 * Whether it holds what the columns before it give (`a and b` after `a` and `b`), drawn on
	 * the gray of a band, apart from them.
	 */
	readonly result: boolean;
}

/** A cell of a table: a few words. */
export type Cell = readonly Inline[];

/** A truth table: its columns, then its rows, a cell per column, each centered. */
export interface TruthTable {
	readonly columns: readonly Column[];
	readonly rows: readonly (readonly Cell[])[];
}

/**
 * A table to look things up in (the conventions, in *Conventions*): across the width of the
 * text, its cells on the left, the first cell of each row heading it. Neither results nor values
 * lit: those are a truth table's.
 */
export interface LookupTable {
	/** The headings of its columns. */
	readonly columns: readonly Cell[];
	/** Its rows, a cell per column, the first one heading the row. */
	readonly rows: readonly (readonly Cell[])[];
}

/**
 * What a part or an entry says, in its order: a paragraph, a list, truth tables, a table to look
 * things up in, an example.
 */
export type Block =
	| { readonly kind: 'paragraph'; readonly inlines: readonly Inline[] }
	| {
			readonly kind: 'list';
			readonly ordered: boolean;
			readonly items: readonly (readonly Inline[])[];
	  }
	/** Tables written one after the other, side by side: the truth tables of `and`, `or`, `not`. */
	| { readonly kind: 'tables'; readonly tables: readonly TruthTable[] }
	/** A table to look things up in, alone across the width of the text. */
	| { readonly kind: 'lookup'; readonly table: LookupTable }
	| { readonly kind: 'example'; readonly example: Example };

/**
 * An entry of a part, its heading in the margin: a built-in function, or a few that go together,
 * or the colors, named as in a program (`start_painting(color)`); a common error of *Errors*, or
 * an element of *The map*, named by a few words (*A missing `:`*, *Wall*).
 */
export interface Entry {
	/**
	 * Its anchor: its first name, without what follows it in parentheses (`start_painting`), or the
	 * one written at the end of its title (`missing-colon`).
	 */
	readonly anchor: string;
	readonly heading: EntryHeading;
	/** The drawing above its heading, an element of *The map*, if any. */
	readonly drawing?: DrawingName;
	readonly blocks: readonly Block[];
}

/** What the margin writes of an entry: its names, or its title. */
export type EntryHeading =
	/**
	 * Its names, each a word of code, one under the other, and the anchors of the names after the
	 * first, which lead to it too (`left_is_clear`).
	 */
	| {
			readonly kind: 'names';
			readonly names: readonly string[];
			readonly aliases: readonly string[];
	  }
	/** A few words, with words of code among them. */
	| { readonly kind: 'title'; readonly title: readonly Inline[] };

/** A part of a section, under its heading: a category of the commands, a notion. */
export interface Part {
	/** Its anchor, from its heading: `move`, `one-instruction-per-line`. */
	readonly anchor: string;
	readonly title: readonly Inline[];
	/** What it says before its entries. */
	readonly blocks: readonly Block[];
	readonly entries: readonly Entry[];
}

/** A section of the manual. */
export interface ManualSection {
	readonly title: string;
	/** The sentence under the title, which says what the section is about, if any. */
	readonly lead: readonly Inline[];
	/** What it says before its first part. */
	readonly blocks: readonly Block[];
	readonly parts: readonly Part[];
}

/**
 * The anchor of a heading, as an address writes it: its words in lowercase, joined by hyphens, a
 * word of code kept as it is written (`one-instruction-per-line`, `else-if`, `turn_left`).
 */
export function anchorOf(text: string): string {
	return text
		.toLowerCase()
		.replace(/[^a-z0-9_]+/g, '-')
		.replace(/^-|-$/g, '');
}

/**
 * The value that a cell of a table holds alone, as a word of code, `true` or `false`, which the
 * page lights or fades, so that the pattern of a truth table shows at a glance; nothing else.
 */
export function truthValue(cell: Cell): boolean | undefined {
	const [only, ...more] = cell;
	if (only?.kind !== 'code' || more.length > 0) return undefined;
	if (only.text === 'true') return true;
	if (only.text === 'false') return false;
	return undefined;
}

/** The anchor of a name of an entry: the name without its parentheses (`start_painting`). */
export function nameAnchor(name: string): string {
	return anchorOf(name.replace(/\(.*$/, ''));
}

/** The text of a heading without its marks, as the anchor and the search read it. */
export function plainText(inlines: readonly Inline[]): string {
	return inlines
		.map((inline) => {
			switch (inline.kind) {
				case 'text':
				case 'code':
					return inline.text;
				case 'break':
					return ' ';
				case 'strong':
				case 'emphasis':
				case 'link':
					return plainText(inline.children);
			}
		})
		.join('');
}

/** The anchors of an entry: its own, then those of its other names, which lead to it too. */
export function entryAnchors({ anchor, heading }: Pick<Entry, 'anchor' | 'heading'>): string[] {
	switch (heading.kind) {
		case 'names':
			return [anchor, ...heading.aliases];
		case 'title':
			return [anchor];
	}
}

/** The anchors of a section: those of its parts, of its entries and of their other names. */
export function anchorsOf(section: ManualSection): string[] {
	return section.parts.flatMap((part) => [part.anchor, ...part.entries.flatMap(entryAnchors)]);
}
