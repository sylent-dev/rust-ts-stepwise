// The marks of a text of the interface in Manrope (see Code in a message in
// docs/design-system.md): its code between backticks, a name of the screen between double
// asterisks (a command, a tab, a control), and a shortcut between double brackets, named by the
// row of the panel **Keyboard shortcuts** that holds its keys (`[[move-line-up]]`), so that its
// keys are written once and follow the computer. A text writes them as `locales/en/levels.ftl`
// says; `marked-text.svelte` draws them.

/** A piece of a marked text. */
export type TextMark =
	| { readonly kind: 'text'; readonly text: string }
	/** Code, which a chip holds. */
	| { readonly kind: 'code'; readonly text: string }
	/** A name of the screen, in bold: **Run**, **Variables**. */
	| { readonly kind: 'name'; readonly text: string }
	/** A shortcut, by the name of its row in the panel of the shortcuts: `indent-lines`. */
	| { readonly kind: 'shortcut'; readonly id: string };

/**
 * The three marks, the first one met winning: a backtick opens code even before a pair of
 * asterisks, so that `` `a ** b` `` stays code. A name of a row is in kebab-case, as every name
 * of the code.
 */
const MARKS = /`([^`]+)`|\*\*(.+?)\*\*|\[\[([a-z0-9]+(?:-[a-z0-9]+)*)\]\]/g;

/**
 * The pieces of a marked text, in their order, the whole text: a mark left open, or empty, stays
 * text as it is written (the tests of the levels refuse it in their texts).
 */
export function textMarks(text: string): TextMark[] {
	const marks: TextMark[] = [];
	let at = 0;
	for (const match of text.matchAll(MARKS)) {
		if (match.index > at) marks.push({ kind: 'text', text: text.slice(at, match.index) });
		const [whole, code, name, shortcut] = match;
		if (code !== undefined) marks.push({ kind: 'code', text: code });
		else if (name !== undefined) marks.push({ kind: 'name', text: name });
		else if (shortcut !== undefined) marks.push({ kind: 'shortcut', id: shortcut });
		at = match.index + whole.length;
	}
	if (at < text.length) marks.push({ kind: 'text', text: text.slice(at) });
	return marks;
}
