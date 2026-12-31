// When the session journal started, as its page writes it in the language of the page.

import { dayOf, dayText } from '#lib/day.ts';
import { LANGUAGE, t } from '#lib/i18n.ts';

/**
 * Since when a journal runs, as `now` sees it: `since 14:02`, and with its day when it started on
 * another one, `since 21 January 2027 at 14:02`. The hours go from 00 to 23 in every language.
 */
export function startedText(startedAt: Date, now: Date): string {
	const time = new Intl.DateTimeFormat(LANGUAGE, {
		hour: '2-digit',
		minute: '2-digit',
		hourCycle: 'h23'
	}).format(startedAt);
	return startedAt.toDateString() === now.toDateString()
		? t('journal-since-time', { time })
		: t('journal-since-day', { day: dayText(dayOf(startedAt)), time });
}
