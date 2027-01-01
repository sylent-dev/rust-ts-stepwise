// What the page of the numbers of the class writes of a value: why a file is left out, how long a
// level took, what an error is named.

import { LANGUAGE, t } from '#lib/i18n.ts';
import type { LeftOut } from '#lib/journal/journal-file.ts';
import type { Section } from '#lib/manual/manual.ts';
import type { ManualPlace } from '#lib/manual/manual-link.ts';
import type { Inline } from '#lib/manual/manual-section.ts';

/** The name of the message that says why files are left out: `class-left-out-changed`. */
export function leftOutMessage(reason: LeftOut): string {
	return `class-left-out-${reason}`;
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
