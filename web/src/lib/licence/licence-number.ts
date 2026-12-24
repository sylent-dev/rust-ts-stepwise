// What the card writes as a real one does, for fun: the number of the licence, and the two lines of
// signs at its bottom, as those that a machine reads (see Robot driving licence in specs.md). Both
// write the name in the 26 letters of the machines; they are the same in every language.

import type { Licence } from './licence.ts';

/** The letters that no accent explains, as the passports write them in the letters of machines. */
const PLAIN_LETTERS: Readonly<Record<string, string>> = {
	Æ: 'AE',
	Œ: 'OE',
	Ø: 'O',
	Ł: 'L',
	Đ: 'D',
	Ð: 'D',
	Þ: 'TH'
};

/** The words of a name in capitals without accents; none for a name in another alphabet. */
function plainWords(name: string): string[] {
	return name
		.normalize('NFD')
		.replace(/\p{M}/gu, '')
		.toUpperCase()
		.replace(/[^A-Z]/gu, (letter) => PLAIN_LETTERS[letter] ?? letter)
		.split(/[^A-Z]+/u)
		.filter((word) => word !== '');
}

/** The most initials that the number holds. */
const MOST_INITIALS = 3;

/** What stands for the initials of a licence without any: Stepwise. */
const NO_INITIALS = 'SW';

/** The number of a licence: the count of its levels, the initials and the day, `70-CM-210127`. */
export function licenceNumber({ earned, levels, name }: Licence): string {
	const initials = plainWords(name)
		.slice(0, MOST_INITIALS)
		.map((word) => word.charAt(0))
		.join('');
	const day = `${earned.day}${earned.month}${earned.year.slice(-2)}`;
	return `${levels}-${initials || NO_INITIALS}-${day}`;
}

/** The length of a line for the machines, in signs. */
const LINE_LENGTH = 41;

/** The two lines for the machines: the name, then the counts and the day, filled up with `<`. */
export function machineLines(licence: Licence): readonly [string, string] {
	const { earned, levels, chapters, name } = licence;
	const line = (text: string) => text.slice(0, LINE_LENGTH).padEnd(LINE_LENGTH, '<');
	return [
		line(`R<STEPWISE<<${plainWords(name).join('<')}`),
		line(`${levels}<LEVELS<<${chapters}<CHAPTERS<<${earned.year}<${earned.month}<${earned.day}`)
	];
}
