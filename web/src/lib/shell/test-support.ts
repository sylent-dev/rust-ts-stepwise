// What the tests of the texts share: whether each mark of a text is drawn (text-marks.ts). Used
// by the tests alone.

import { textMarks } from './text-marks.ts';

/**
 * How the screen draws a text: as it is written (a title: a heading, a link, the tab of the
 * browser), with its marks but without keys (the details of the command menu, the idea of a
 * chapter), or with its marks and the keys of the screen (the goal and the hint of a level, in
 * the bubble of the goal).
 */
export type Drawing = 'plain' | 'marks' | 'keys';

/**
 * What is wrong with the marks of a text, nothing when the screen draws each of them: no mark
 * where the text is drawn as it is written, no shortcut where it is drawn without keys, no mark
 * in a name in bold, which is drawn as it is written, and what `textMarks` leaves as text holds
 * no sign of a mark, and no HTML. Whether a row has the name of a shortcut is held by the tests
 * of the panel (`level-screen/level-shortcuts.spec.ts`). The code is left out, which may hold
 * `*`, `**`, `[[` or `<`.
 */
export function wrongMarks(text: string, drawing: Drawing): string | undefined {
	const marks = textMarks(text);
	if (drawing === 'plain' && marks.some(({ kind }) => kind !== 'text'))
		return 'a mark in a text drawn as it is written';
	if (drawing !== 'keys' && marks.some(({ kind }) => kind === 'shortcut'))
		return 'a shortcut without keys';
	if (marks.some((mark) => mark.kind === 'name' && /[`*]|\[\[|\]\]/.test(mark.text)))
		return 'a mark in a name in bold';
	const loose = marks
		.flatMap((mark) => (mark.kind === 'text' || mark.kind === 'name' ? [mark.text] : []))
		.join('\n');
	if (/``|\*\*\*\*|\[\[\]\]/.test(loose)) return 'an empty mark';
	if (loose.includes('`')) return 'a backtick left open';
	if (/\[\[[^\]]*\]\]/.test(loose)) return 'a shortcut named otherwise than a row';
	if (/\[\[|\]\]/.test(loose)) return 'double brackets left open';
	if (loose.includes('**')) return 'double asterisks left open';
	if (loose.includes('*')) return 'an asterisk alone, outside the code';
	if (/<\/?[a-z]/i.test(loose)) return 'HTML';
	return undefined;
}
