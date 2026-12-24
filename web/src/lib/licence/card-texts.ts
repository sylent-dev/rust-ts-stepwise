// The texts of the licence, in the language of the page (see Robot driving licence in specs.md):
// those of its card, and the line under it on the sheet.

import { dayText } from '#lib/day.ts';
import { t } from '#lib/i18n.ts';
import type { Licence } from './licence.ts';

/** What the card and the sheet write around what the licence says. */
export interface CardTexts {
	readonly title: string;
	readonly name: string;
	readonly since: string;
	/** The day it was earned: `21 January 2027`. */
	readonly day: string;
	readonly until: string;
	readonly nextLevel: string;
	readonly vehicle: string;
	readonly robot: string;
	readonly number: string;
	readonly drives: string;
	/** The ribbon across the corner: `70 levels completed`. */
	readonly completed: string;
	/** The line under the card, on the sheet alone. */
	readonly smallPrint: string;
}

/** The texts of the card of `licence`. */
export function cardTexts({ earned, levels }: Licence): CardTexts {
	return {
		title: t('licence-title'),
		name: t('licence-name'),
		since: t('licence-since'),
		day: dayText(earned),
		until: t('licence-until'),
		nextLevel: t('licence-next-level'),
		vehicle: t('licence-vehicle'),
		robot: t('licence-robot'),
		number: t('licence-number'),
		drives: t('licence-drives'),
		completed: t('licence-completed', { levels }),
		smallPrint: t('licence-small-print')
	};
}
