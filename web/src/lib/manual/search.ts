// The search of the manual (see Manual in specs.md): what it finds for the letters typed among the
// sections, their parts and their entries, by their names, each under its place, and where the
// letters found lie in each name. Pure, so it is tested without a page.

import type { Language } from '#lib/i18n.ts';
import type { Section, SectionName } from './manual.ts';
import type { ManualPlace } from './manual-link.ts';
import { entryAnchors, type Entry, type Inline } from './manual-section.ts';

/**
 * The command that the search suggests when it finds nothing, a word of the language, never
 * translated; a test holds that it finds something.
 */
export const SUGGESTED_COMMAND = 'forward';

/** A piece of a name: a few words, or a word of code, which the list writes in its font. */
export interface NamePiece {
	readonly text: string;
	readonly code: boolean;
}

/**
 * What the search may find: a section, a part or an entry, by one of its names, and the place of
 * the manual that it opens.
 */
export interface Findable extends ManualPlace {
	/** Its name, as the list writes it: `5. Loops`, `Comparisons`, `turn_left()`. */
	readonly name: readonly NamePiece[];
	/**
	 * Where it lies, as the list writes it above it: nothing for a section, which lies in the
	 * manual, its section for a part, its section and its part for an entry.
	 */
	readonly place: readonly (readonly NamePiece[])[];
	/**
	 * The section it opens, at the anchor of a part or of an entry; a section has none, and opens
	 * at its top.
	 */
	readonly section: SectionName;
	/** The language of its section, its place and its name written in it. */
	readonly language: Language;
}

/** A name cut around the letters found, the first place where they lie: one span to mark. */
export interface CutName {
	readonly before: readonly NamePiece[];
	readonly found: readonly NamePiece[];
	readonly after: readonly NamePiece[];
}

/** A result: what was found, and its name cut around the letters found. */
export interface Result {
	readonly findable: Findable;
	readonly name: CutName;
}

/** The results of one place, under it. */
export interface Group {
	readonly place: readonly (readonly NamePiece[])[];
	/**
	 * The language its place is written in, the one of its section: nothing for the sections,
	 * which lie in the manual, a word of the interface.
	 */
	readonly language: Language | undefined;
	readonly results: readonly Result[];
}

/** The pieces of a heading, its words of code apart from its words, without their marks. */
function piecesOf(inlines: readonly Inline[]): NamePiece[] {
	return inlines.flatMap((inline): NamePiece[] => {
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

/** An entry by each of its names, which leads to its own anchor, or by its title. */
function entryNames(entry: Entry): { name: NamePiece[]; anchor: string }[] {
	switch (entry.heading.kind) {
		case 'names': {
			const anchors = entryAnchors(entry);
			return entry.heading.names.map((name, index) => ({
				name: [{ text: name, code: true }],
				anchor: anchors[index] ?? entry.anchor
			}));
		}
		case 'title':
			return [{ name: piecesOf(entry.heading.title), anchor: entry.anchor }];
	}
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
	return manual.flatMap((section) => {
		const sectionName: NamePiece[] = [{ text: titleOf(section), code: false }];
		const { language } = section;
		return [
			{ name: sectionName, place: [], section: section.name, language },
			...section.text.parts.flatMap((part) => {
				const partName = piecesOf(part.title);
				return [
					{
						name: partName,
						place: [sectionName],
						section: section.name,
						language,
						anchor: part.anchor
					},
					...part.entries.flatMap((entry) =>
						entryNames(entry).map(({ name, anchor }) => ({
							name,
							place: [sectionName, partName],
							section: section.name,
							language,
							anchor
						}))
					)
				];
			})
		];
	});
}

/**
 * A character as the search compares it: in lowercase, without its accents, an underscore or any
 * space read as a space; the character itself when folding it would change its length, so that a
 * letter found in the folded text lies at the same place in the name.
 */
function foldCharacter(character: string): string {
	if (character === '_' || /^\s$/u.test(character)) return ' ';
	const folded = character.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
	return folded.length === character.length ? folded : character;
}

/**
 * A text as the search compares it, as long as the text itself: `Turn_Left()` and `turn left()`
 * fold the same, and so do `é` and `e`.
 */
export function fold(text: string): string {
	return Array.from(text, foldCharacter).join('');
}

/** The letters typed as the search compares them: their spaces around and in a row are one. */
export function foldQuery(query: string): string {
	return fold(query.trim().replace(/\s+/gu, ' '));
}

/** The text of a name, its pieces joined. */
function textOf(name: readonly NamePiece[]): string {
	return name.map(({ text }) => text).join('');
}

/** The pieces of `name` between the letters `start` and `end` of its text, cut where they fall. */
function between(name: readonly NamePiece[], start: number, end: number): NamePiece[] {
	let offset = 0;
	return name.flatMap(({ text, code }) => {
		const from = offset;
		offset += text.length;
		const piece = text.slice(Math.max(start, from) - from, Math.max(end - from, 0));
		return piece === '' ? [] : [{ text: piece, code }];
	});
}

/** A name cut around the letters from `start` to `end` of its text. */
function cut(name: readonly NamePiece[], start: number, end: number): CutName {
	return {
		before: between(name, 0, start),
		found: between(name, start, end),
		after: between(name, end, Infinity)
	};
}

/** The text of a place, its names joined, to tell one place from another. */
function placeKey(place: readonly (readonly NamePiece[])[]): string {
	return place.map(textOf).join(' › ');
}

/**
 * What the search finds for `query`: every name of `index` that holds its letters, whatever their
 * case and their accents, an underscore read as a space, the first place where they lie marked;
 * the results in the order of the manual, each under its place, the places in the order of their
 * first result. Nothing for letters that are only spaces.
 */
export function search(index: readonly Findable[], query: string): Group[] {
	const letters = foldQuery(query);
	if (letters === '') return [];
	const groups = new Map<string, Group & { results: Result[] }>();
	for (const findable of index) {
		const at = fold(textOf(findable.name)).indexOf(letters);
		if (at < 0) continue;
		const key = placeKey(findable.place);
		const group = groups.get(key) ?? {
			place: findable.place,
			language: findable.place.length === 0 ? undefined : findable.language,
			results: []
		};
		group.results.push({ findable, name: cut(findable.name, at, at + letters.length) });
		groups.set(key, group);
	}
	return [...groups.values()];
}
