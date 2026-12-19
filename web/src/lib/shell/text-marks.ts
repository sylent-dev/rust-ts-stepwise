// The marks of a text of the interface in Manrope (see Code in a message in
// docs/design-system.md): its code between backticks, and a name of the screen between double
// asterisks (a command, a tab, a control). A text writes them as `locales/en/levels.ftl` says;
// `marked-text.svelte` draws them. A text of a level names no keys: the column **New** of its goal
// shows the keys of each command that the level brings (decided on 2026-12-18, the goals saying
// their task alone).

/** A piece of a marked text. */
export type TextMark =
	| { readonly kind: 'text'; readonly text: string }
	/** Code, which a chip holds. */
	| { readonly kind: 'code'; readonly text: string }
	/** A name of the screen, in bold: **Run**, **Variables**. */
	| { readonly kind: 'name'; readonly text: string };

/**
 * The two marks, the first one met winning: a backtick opens code even before a pair of
 * asterisks, so that `` `a ** b` `` stays code.
 */
const MARKS = /`([^`]+)`|\*\*(.+?)\*\*/g;

/**
 * The pieces of a marked text, in their order, the whole text: a mark left open, or empty, stays
 * text as it is written (the tests of the levels refuse it in their texts).
 */
export function textMarks(text: string): TextMark[] {
	const marks: TextMark[] = [];
	let at = 0;
	for (const match of text.matchAll(MARKS)) {
		if (match.index > at) marks.push({ kind: 'text', text: text.slice(at, match.index) });
		const [whole, code, name] = match;
		if (code !== undefined) marks.push({ kind: 'code', text: code });
		else if (name !== undefined) marks.push({ kind: 'name', text: name });
		at = match.index + whole.length;
	}
	if (at < text.length) marks.push({ kind: 'text', text: text.slice(at) });
	return marks;
}
