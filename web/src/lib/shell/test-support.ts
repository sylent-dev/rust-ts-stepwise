// What the tests of the texts share: whether each mark of a text is drawn (text-marks.ts).

import { textMarks } from './text-marks.ts';

/**
 * What is wrong with the marks of a text, nothing when the interface draws each of them: what
 * `textMarks` leaves as text, or as a name in bold, holds no sign of a mark, and no HTML. A text
 * drawn without keys (the details of the command menu, the idea of a chapter) names no shortcut;
 * whether a row has the name of a shortcut is held by the tests of the panel
 * (`level-screen/level-shortcuts.spec.ts`). The code is left out, which may hold `*`, `**`, `[[`
 * or `<`.
 */
export function wrongMarks(text: string, { shortcuts = true } = {}): string | undefined {
	const marks = textMarks(text);
	if (!shortcuts && marks.some(({ kind }) => kind === 'shortcut')) return 'a shortcut without keys';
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
