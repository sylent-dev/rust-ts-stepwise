import { describe, expect, it } from 'vitest';
import { loadTestCore } from '#lib/core/test-support.ts';
import { manualPath } from '#lib/manual/manual-link.ts';
import { type FoundBy, type LeadingWord, wordLeadAt } from './word-leads.ts';

loadTestCore();

/** The code `marked` without its `|`, and the word that the place of the `|` finds there. */
function found(marked: string, by: FoundBy): { code: string; lead: LeadingWord | undefined } {
	const offset = marked.indexOf('|');
	const code = marked.replace('|', '');
	const from = code.lastIndexOf('\n', offset - 1) + 1;
	const end = code.indexOf('\n', offset);
	const text = code.slice(from, end === -1 ? undefined : end);
	return { code, lead: wordLeadAt(code, { text, from, at: offset - from }, by) };
}

/**
 * Where the word that the place of `|` finds in `marked` leads: the address of its place in the
 * manual, or the line and the column of its declaration (`2:10`); `undefined` for nowhere.
 */
function leadAt(marked: string, by: FoundBy = 'cursor'): string | undefined {
	const { code, lead } = found(marked, by);
	if (!lead) return undefined;
	if (lead.kind === 'manual') return manualPath(lead.place);
	const before = code.slice(0, lead.at).split('\n');
	return `${String(before.length)}:${String((before.at(-1)?.length ?? 0) + 1)}`;
}

/** The word that the place of `|` finds in `marked`, as Ctrl+click underlines it. */
function wordAt(marked: string, by: FoundBy): string | undefined {
	const { code, lead } = found(marked, by);
	return lead && code.slice(lead.from, lead.to);
}

describe('wordLeadAt', () => {
	it('finds a built-in function, the cursor in it or just after it', () => {
		expect(leadAt('    |forward()')).toBe('manual/commands#forward');
		expect(leadAt('    for|ward()')).toBe('manual/commands#forward');
		expect(leadAt('    forward|()')).toBe('manual/commands#forward');
		expect(leadAt('start_painting(r|ed)')).toBe('manual/commands#red');
	});

	it('finds the word on a character of which the pointer is', () => {
		expect(leadAt('    |forward()', 'pointer')).toBe('manual/commands#forward');
		expect(leadAt('    forwar|d()', 'pointer')).toBe('manual/commands#forward');
		expect(leadAt('    forward|()', 'pointer')).toBeUndefined();
		expect(leadAt('   | forward()', 'pointer')).toBeUndefined();
	});

	it('finds the word at the cursor after an emoji, which counts two units of a text', () => {
		expect(leadAt('print("🤖") o|r true')).toBe('manual/conditions#and-or-not');
	});

	it('prefers the stretch that the cursor is in to the one that ends at it', () => {
		expect(leadAt('let a = b|+1')).toBe('manual/variables#computing');
		expect(leadAt('print(|steps)')).toBeUndefined();
	});

	it('finds a comment by its # alone, which it underlines alone', () => {
		expect(leadAt('|# Paint a square')).toBe('manual/your-first-program#comments');
		expect(leadAt('forward()  #| go')).toBe('manual/your-first-program#comments');
		expect(leadAt('# Paint |a square')).toBeUndefined();
		expect(leadAt('|# Paint a square', 'pointer')).toBe('manual/your-first-program#comments');
		expect(leadAt('#| Paint a square', 'pointer')).toBeUndefined();
		expect(wordAt('|# Paint a square', 'pointer')).toBe('#');
	});

	it('underlines the word that leads, offsets of the whole code', () => {
		expect(wordAt('forward()\nrepeat 4:\n    turn_l|eft()', 'pointer')).toBe('turn_left');
		expect(wordAt('el|se if x > 1:', 'pointer')).toBe('else');
		expect(wordAt('else i|f x > 1:', 'pointer')).toBe('if');
	});

	it('leads a function of the program to its definition, called above or in its own body', () => {
		const code = 'function paint_side(length):\n    forward()\n    paint_side(length - 1)\n';
		expect(leadAt(`${code}pa|int_side(3)`)).toBe('1:10');
		expect(leadAt(`${code}paint_side|(3)`)).toBe('1:10');
		expect(leadAt(`${code}|paint_side(3)`, 'pointer')).toBe('1:10');
		expect(leadAt(code.replace('    paint_side', '    paint_|side'))).toBe('1:10');
	});

	it('leads a variable to its let, and a parameter among those of its function', () => {
		expect(leadAt('let steps = 0\nwhile front_is_clear():\n    st|eps = steps + 1')).toBe('1:5');
		expect(leadAt('let steps = 0\nprint(steps|)')).toBe('1:5');
		expect(leadAt('function walk(a, length):\n    repeat len|gth:\n        forward()')).toBe(
			'1:18'
		);
	});

	it('leads a name to the declaration that exists at its place, in the blocks open there', () => {
		const code = 'let side = 1\nfunction square(side):\n    forward(side)\n';
		expect(leadAt(code.replace('(side)\n', '(si|de)\n'))).toBe('2:17');
		expect(leadAt(`${code}forward(si|de)`)).toBe('1:5');
	});

	it('leads nowhere from a declaration itself, nor from a name declared nowhere above', () => {
		expect(leadAt('function paint_|side(length):\n    forward()')).toBeUndefined();
		expect(leadAt('function paint_side(len|gth):\n    forward()')).toBeUndefined();
		expect(leadAt('let si|des = 0')).toBeUndefined();
		expect(leadAt('forward(st|eps)\nlet steps = 0')).toBeUndefined();
		expect(leadAt('paint_si|de(3)\nfunction paint_side(length):\n    forward()')).toBeUndefined();
	});

	it('leads nowhere from a name that the blocks open there do not see', () => {
		expect(leadAt('let steps = 1\nfunction f():\n    print(st|eps)')).toBeUndefined();
		expect(leadAt('if true:\n    let a = 1\nprint(|a)')).toBeUndefined();
	});

	it('leads nowhere from a name under a syntax error, which hides the names', () => {
		expect(leadAt('let steps = 0\nrepeat 4\nprint(st|eps)')).toBeUndefined();
	});

	it('leads nowhere from a number, a text, a parenthesis or a blank', () => {
		expect(leadAt('repeat 4|:')).toBeUndefined();
		expect(leadAt('print("He|llo")')).toBeUndefined();
		expect(leadAt('forward(|)')).toBeUndefined();
		expect(leadAt('|')).toBeUndefined();
		expect(leadAt('  |  forward()')).toBeUndefined();
	});
});
