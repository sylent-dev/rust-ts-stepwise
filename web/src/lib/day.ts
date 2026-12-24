// A day, and how a sentence writes it in the language of the page: the one of the robot driving
// licence, and the one the website was built.

import { LANGUAGE, t } from '#lib/i18n.ts';

/** A day, its parts written in figures: two for the month and for the day, four for the year. */
export interface Day {
	readonly year: string;
	readonly month: string;
	readonly day: string;
}

/**
 * A day as a sentence writes it, `21 January 2027`: its month named by the browser, its parts in the
 * order of the message.
 */
export function dayText({ year, month, day }: Day): string {
	const firstOfMonth = new Date(Number(year), Number(month) - 1, 1);
	return t('app-day', {
		day: Number(day),
		month: new Intl.DateTimeFormat(LANGUAGE, { month: 'long' }).format(firstOfMonth),
		year
	});
}
