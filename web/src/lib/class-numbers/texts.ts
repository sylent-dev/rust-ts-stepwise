// What the page of the numbers of the class writes of a value: why a file is left out, what a point
// of the inspection says, how long a level took, what an error is named.

import { LANGUAGE, t } from '#lib/i18n.ts';
import type { LeftOut } from '#lib/journal/journal-file.ts';
import { levelMessage } from '#lib/levels/levels.ts';
import type { Section } from '#lib/manual/manual.ts';
import type { ManualPlace } from '#lib/manual/manual-link.ts';
import type { Inline } from '#lib/manual/manual-section.ts';
import type { ClassPoint, CountedPoint, PointName } from './class-points.ts';
import type { ANSWERED_WORDS, Word } from './inspection.ts';

/** The name of the message that says why files are left out: `class-left-out-changed`. */
export function leftOutMessage(reason: LeftOut): string {
	return `class-left-out-${reason}`;
}

/** The name of the message of the part of the robot that a point wears out: `class-part-steps`. */
export function partMessage(name: PointName): string {
	return `class-part-${name}`;
}

/** The name of the message of what a point counts: `class-count-steps`. */
export function countMessage(name: CountedPoint): string {
	return `class-count-${name}`;
}

/** The name of the message of what the robot says at the end: `class-says-thanks`. */
export function speechMessage(word: Word): string {
	return `class-says-${word}`;
}

/** The name of the message of what the class answers to it: `class-reply-thanks`. */
export function replyMessage(word: (typeof ANSWERED_WORDS)[number]): string {
	return `class-reply-${word}`;
}

/** What a point answers once inspected: what its number counts, or the name that it is about. */
export function answerText(point: ClassPoint): string {
	if (point.name === 'level') return t(levelMessage(point.level, 'title'));
	if (point.name === 'error') return point.family;
	return t(countMessage(point.name), { count: point.value });
}

/** A whole number, as the language writes it: `41,370` in English, `41 370` in French. */
export function numberText(value: number): string {
	return new Intl.NumberFormat(LANGUAGE).format(value);
}

/** An average, to one digit after the comma: `6,2` in French, `6.2` in English. */
export function averageText(value: number): string {
	return new Intl.NumberFormat(LANGUAGE, {
		minimumFractionDigits: 1,
		maximumFractionDigits: 1
	}).format(value);
}

/** A length of time, in milliseconds, to the second: `45 s`, `1 min 35`, `4 min 00`. */
export function timeText(time: number): string {
	const all = Math.round(time / 1000);
	const [minutes, seconds] = [Math.floor(all / 60), all % 60];
	return minutes === 0
		? t('class-seconds', { seconds })
		: t('class-minutes', { minutes, seconds: String(seconds).padStart(2, '0') });
}

/** How the manual names an error. */
export interface ErrorName {
	/** Its family, as Python names it: the title of a part of *Errors*. */
	readonly family: readonly Inline[];
	/** The title of its entry; none for an error that has only its family. */
	readonly title: readonly Inline[] | undefined;
}

/** The name that the manual gives to the error of a place of its section *Errors*. */
export function errorName(
	manual: readonly Section[],
	{ section, anchor }: ManualPlace
): ErrorName | undefined {
	const parts = manual.find(({ name }) => name === section)?.text.parts ?? [];
	for (const part of parts) {
		const entry = part.entries.find((one) => one.anchor === anchor);
		if (!entry && part.anchor !== anchor) continue;
		const heading = entry?.heading;
		return { family: part.title, title: heading?.kind === 'title' ? heading.title : undefined };
	}
	return undefined;
}
