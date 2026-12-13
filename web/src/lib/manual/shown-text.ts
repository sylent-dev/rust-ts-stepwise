// What a text of the manual shows of a section (see Manual in specs.md): the page shows it whole,
// from its title; the drawer of the level screen shows it from the place it opens at, an entry and
// what follows it in its section, or a part and the parts after it, what comes before that place
// being left to the page (chosen by the owner on 2026-12-13).

import type { Entry, ManualSection, Part } from './manual-section.ts';

/** Where a text starts in its section. */
export type TextStart =
	/** At the top of the section: its title, its lead and what it says before its first part. */
	| { readonly kind: 'section' }
	/** At a part: its heading, what it says and its entries. */
	| { readonly kind: 'part'; readonly part: Part }
	/**
	 * At an entry: the entry and those after it in its part, without the heading of the part nor
	 * what it says before its entries.
	 */
	| { readonly kind: 'entry'; readonly part: Part; readonly entries: readonly Entry[] };

/** What a text shows of a section: where it starts, then the parts after that place, whole. */
export interface ShownText {
	readonly start: TextStart;
	readonly after: readonly Part[];
}

/** The whole section, from its title, as the page shows it. */
export function wholeSection(section: ManualSection): ShownText {
	return { start: { kind: 'section' }, after: section.parts };
}

/** Whether `entry` is at `anchor`: its own, or the one of another of its names. */
function entryAt(entry: Entry, anchor: string): boolean {
	return (
		entry.anchor === anchor ||
		(entry.heading.kind === 'names' && entry.heading.aliases.includes(anchor))
	);
}

/**
 * What the drawer shows of `section` from `anchor`, a part or an entry of it, as a link names it:
 * the part and the parts after it, or the entry, those after it in its part and the parts after
 * that one. Without an anchor, or with one that the section doesn't hold, the whole section.
 */
export function shownFrom(section: ManualSection, anchor: string | undefined): ShownText {
	if (anchor !== undefined) {
		for (const [at, part] of section.parts.entries()) {
			const after = section.parts.slice(at + 1);
			if (part.anchor === anchor) return { start: { kind: 'part', part }, after };
			const first = part.entries.findIndex((entry) => entryAt(entry, anchor));
			if (first >= 0) {
				return { start: { kind: 'entry', part, entries: part.entries.slice(first) }, after };
			}
		}
	}
	return wholeSection(section);
}
