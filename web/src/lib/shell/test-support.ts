// What the tests of the texts share: whether each mark of a text is drawn (text-marks.ts). Used
// by the tests alone.

import { textMarks } from './text-marks.ts';

/**
 * How the screen draws a text: as it is written (a title: a heading, a link, the tab of the
 * browser), or with its marks (the goal and the hint of a level, the details of the command menu).
 */
export type Drawing = 'plain' | 'marks';

/**
 * What is wrong with the marks of a text, nothing when the screen draws each of them: no mark
 * where the text is drawn as it is written, no mark in a name in bold, which is drawn as it is
 * written, and what `textMarks` leaves as text holds no sign of a mark, no double brackets, which
 * marked a shortcut until the goals said their task alone (2026-12-18), and no HTML. The code is
 * left out, which may hold `*`, `**`, `[[` or `<`.
 */
export function wrongMarks(text: string, drawing: Drawing): string | undefined {
	const marks = textMarks(text);
	if (drawing === 'plain' && marks.some(({ kind }) => kind !== 'text'))
		return 'a mark in a text drawn as it is written';
	if (marks.some((mark) => mark.kind === 'name' && /[`*]/.test(mark.text)))
		return 'a mark in a name in bold';
	const loose = marks
		.flatMap((mark) => (mark.kind === 'text' || mark.kind === 'name' ? [mark.text] : []))
		.join('\n');
	if (/``|\*\*\*\*/.test(loose)) return 'an empty mark';
	if (loose.includes('`')) return 'a backtick left open';
	if (/\[\[|\]\]/.test(loose)) return 'double brackets, which mark nothing';
	if (loose.includes('**')) return 'double asterisks left open';
	if (loose.includes('*')) return 'an asterisk alone, outside the code';
	if (/<\/?[a-z]/i.test(loose)) return 'HTML';
	return undefined;
}
