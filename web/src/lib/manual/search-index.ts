// What the search of the manual looks into (see Manual in specs.md): each section, part and entry,
// by its names, with the texts it says and the place it opens. Pure, so it is tested without a page.

import type { Language } from '#lib/i18n.ts';
import type { Section } from './manual.ts';
import type { ManualPlace } from './manual-link.ts';
import { type Block, entryAnchors, type Entry, type Inline, type Part } from './manual-section.ts';
import { type Piece, textOf } from './marked-text.ts';
import { fold } from './search-text.ts';

/** A text that the search looks into: as the list writes it, and as the search compares it. */
export interface SearchedText {
	readonly pieces: readonly Piece[];
	/** Its letters folded, as many as those of its pieces. */
	readonly folded: string;
}

/** A name of what the search may find, and the place of the manual that it opens. */
export interface FindableName extends ManualPlace {
	readonly name: SearchedText;
}

/** What the search may find: a section, a part or an entry. */
export interface Findable extends ManualPlace {
	/**
	 * Each of its names, as the list writes it: `5. Loops`, `Comparisons`, `turn_left()`; an entry
	 * may have several, which lead each to its own anchor.
	 */
	readonly names: readonly FindableName[];
	/** Its names in one, for what is found in its texts: `red, yellow, blue`. */
	readonly heading: SearchedText;
	/**
	 * What it says, a paragraph or an item of a list each: neither its examples nor its tables,
	 * whose rows lead to the parts and the entries that say the same.
	 */
	readonly texts: readonly SearchedText[];
	/**
	 * Where it lies, as the list writes it above it: nothing for a section, which lies in the
	 * manual, its section for a part, its section and its part for an entry.
	 */
	readonly place: readonly (readonly Piece[])[];
	/** The language of its section, its place, its names and its texts written in it. */
	readonly language: Language;
}

/** The pieces of a text, its words of code apart from its words, without its marks. */
function piecesOf(inlines: readonly Inline[]): Piece[] {
	return inlines.flatMap((inline): Piece[] => {
		switch (inline.kind) {
			case 'text':
				return [{ text: inline.text, code: false }];
			case 'code':
				return [{ text: inline.text, code: true }];
			case 'break':
				return [{ text: ' ', code: false }];
			case 'strong':
			case 'emphasis':
			case 'link':
				return piecesOf(inline.children);
		}
	});
}

/** A text to look into, folded once for every search. */
function searched(pieces: readonly Piece[]): SearchedText {
	return { pieces, folded: fold(textOf(pieces)) };
}

/** The texts of a few blocks, each of their paragraphs and of the items of their lists. */
function textsOf(blocks: readonly Block[]): SearchedText[] {
	return blocks.flatMap((block) => {
		switch (block.kind) {
			case 'paragraph':
				return [searched(piecesOf(block.inlines))];
			case 'list':
				return block.items.map((item) => searched(piecesOf(item)));
			case 'tables':
			case 'lookup':
			case 'example':
				return [];
		}
	});
}

/** An entry by each of its names, which leads to its own anchor, or by its title. */
function entryNames(entry: Entry): { pieces: Piece[]; anchor: string }[] {
	switch (entry.heading.kind) {
		case 'names': {
			const anchors = entryAnchors(entry);
			return entry.heading.names.map((name, index) => ({
				pieces: [{ text: name, code: true }],
				anchor: anchors[index] ?? entry.anchor
			}));
		}
		case 'title':
			return [{ pieces: piecesOf(entry.heading.title), anchor: entry.anchor }];
	}
}

/** An entry of `section`, which lies at `place`. */
function findableEntry(
	{ name: section, language }: Section,
	place: readonly (readonly Piece[])[],
	entry: Entry
): Findable {
	const names = entryNames(entry);
	return {
		section,
		anchor: entry.anchor,
		language,
		place,
		names: names.map(({ pieces, anchor }) => ({ section, anchor, name: searched(pieces) })),
		heading: searched(
			names.flatMap(({ pieces }, index) =>
				index === 0 ? pieces : [{ text: ', ', code: false }, ...pieces]
			)
		),
		texts: textsOf(entry.blocks)
	};
}

/** A part of `section`, whose name is `sectionName`, then its entries. */
function findablePart(section: Section, sectionName: readonly Piece[], part: Part): Findable[] {
	const { anchor } = part;
	const partName = piecesOf(part.title);
	const name = searched(partName);
	return [
		{
			section: section.name,
			anchor,
			language: section.language,
			place: [sectionName],
			names: [{ section: section.name, anchor, name }],
			heading: name,
			texts: textsOf(part.blocks)
		},
		...part.entries.map((entry) => findableEntry(section, [sectionName, partName], entry))
	];
}

/**
 * Everything the search may find, in the order of the manual: each section, then each of its
 * parts followed by its entries. `titleOf` writes the name of a section, as the list of the
 * sections writes it (`5. Loops`).
 */
export function searchIndex(
	manual: readonly Section[],
	titleOf: (section: Section) => string
): Findable[] {
	return manual.flatMap((section): Findable[] => {
		const sectionName: Piece[] = [{ text: titleOf(section), code: false }];
		const name = searched(sectionName);
		const { lead, blocks, parts } = section.text;
		return [
			{
				section: section.name,
				language: section.language,
				place: [],
				names: [{ section: section.name, name }],
				heading: name,
				texts: [searched(piecesOf(lead)), ...textsOf(blocks)]
			},
			...parts.flatMap((part) => findablePart(section, sectionName, part))
		];
	});
}
