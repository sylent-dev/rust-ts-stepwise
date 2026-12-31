// What the tests of the session journal share (journal.spec.ts, journal-page.spec.ts): the journal
// as the browser keeps it.
import type { Page } from '@playwright/test';

/** The key under which the browser keeps the journal. */
export const JOURNAL_KEY = 'stepwise.journal';

/**
 * Puts a journal in the browser, in place of the one it holds, just started unless `field` gives it
 * other events: the next page opened reads it.
 */
export async function saveJournal(page: Page, field: { events?: unknown[] } = {}): Promise<void> {
	await page.goto('levels');
	await page.evaluate(
		([key, events]) => {
			const journal = {
				session: 'a7f3c29e51b04d68',
				startedAt: '2027-01-21T13:02:00.000Z',
				events,
				version: 1
			};
			localStorage.setItem(key, JSON.stringify(journal));
		},
		[JOURNAL_KEY, field.events ?? []] as const
	);
}
